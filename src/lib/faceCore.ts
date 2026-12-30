import type * as OrtType from "onnxruntime-web/wasm";

export type CanvasSource =
  | HTMLImageElement
  | HTMLVideoElement
  | HTMLCanvasElement
  | ImageBitmap
  | OffscreenCanvas;

export type AnyCanvas = HTMLCanvasElement | OffscreenCanvas;
export type AnyCanvas2DContext =
  | CanvasRenderingContext2D
  | OffscreenCanvasRenderingContext2D;

export type ScanQualityMode = "balanced" | "high";

export interface FaceBox {
  x: number;
  y: number;
  width: number;
  height: number;
  imageWidth: number;
  imageHeight: number;
}

export interface FaceDetail {
  descriptor: Float32Array;
  box: FaceBox;
}

interface RawDetection {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  score: number;
  kps: Array<[number, number]>;
}

const SCRFD_STRIDES = [8, 16, 32] as const;
const SCRFD_NUM_ANCHORS = 2;
const ARCFACE_INPUT_SIZE = 112;
const EMBEDDING_DIM = 512;

/** Standard 5-point reference landmarks on a 112x112 ArcFace chip. */
const ARCFACE_DST: Array<[number, number]> = [
  [38.2946, 51.6963],
  [73.5318, 51.5014],
  [56.0252, 71.7366],
  [41.5493, 92.3655],
  [70.7299, 92.2041],
];

export interface CanvasFactory {
  create: (width: number, height: number) => AnyCanvas;
}

export interface FacePipelineState {
  ort: typeof OrtType | null;
  scrfd: OrtType.InferenceSession | null;
  arcface: OrtType.InferenceSession | null;
  initPromise: Promise<void> | null;
  detCanvas: AnyCanvas | null;
  detCtx: AnyCanvas2DContext | null;
  alignCanvas: AnyCanvas | null;
  alignCtx: AnyCanvas2DContext | null;
  queue: Promise<unknown>;
}

export function createPipelineState(): FacePipelineState {
  return {
    ort: null,
    scrfd: null,
    arcface: null,
    initPromise: null,
    detCanvas: null,
    detCtx: null,
    alignCanvas: null,
    alignCtx: null,
    queue: Promise.resolve(),
  };
}

function withLock<T>(
  state: FacePipelineState,
  task: () => Promise<T>,
): Promise<T> {
  const next = state.queue.then(task, task);
  state.queue = next.catch(() => {});
  return next;
}

function getDetContext(
  state: FacePipelineState,
  factory: CanvasFactory,
  size: number,
): AnyCanvas2DContext {
  if (!state.detCanvas) {
    state.detCanvas = factory.create(size, size);
    state.detCtx = state.detCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as AnyCanvas2DContext | null;
  }
  if (state.detCanvas.width !== size || state.detCanvas.height !== size) {
    state.detCanvas.width = size;
    state.detCanvas.height = size;
  }
  if (!state.detCtx) {
    throw new Error("Gagal membuat canvas 2D untuk deteksi wajah.");
  }
  return state.detCtx;
}

function getAlignContext(
  state: FacePipelineState,
  factory: CanvasFactory,
): AnyCanvas2DContext {
  if (!state.alignCanvas) {
    state.alignCanvas = factory.create(ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
    state.alignCtx = state.alignCanvas.getContext("2d", {
      willReadFrequently: true,
    }) as AnyCanvas2DContext | null;
  }
  if (!state.alignCtx) {
    throw new Error("Gagal membuat canvas 2D untuk alignment wajah.");
  }
  return state.alignCtx;
}

export function getSourceDimensions(input: CanvasSource): {
  width: number;
  height: number;
} {
  if (typeof HTMLVideoElement !== "undefined" && input instanceof HTMLVideoElement) {
    return { width: input.videoWidth || 0, height: input.videoHeight || 0 };
  }
  if (typeof HTMLImageElement !== "undefined" && input instanceof HTMLImageElement) {
    return {
      width: input.naturalWidth || input.width || 0,
      height: input.naturalHeight || input.height || 0,
    };
  }
  return { width: input.width || 0, height: input.height || 0 };
}

export async function initPipeline(
  state: FacePipelineState,
  baseOrigin: string,
): Promise<void> {
  if (state.scrfd && state.arcface) return;
  if (state.initPromise) return state.initPromise;

  const normalizedOrigin = baseOrigin.replace(/\/+$/, "");

  state.initPromise = (async () => {
    const ort = await import("onnxruntime-web/wasm");
    ort.env.wasm.wasmPaths = `${normalizedOrigin}/wasm/`;
    ort.env.wasm.numThreads = 1;
    ort.env.wasm.simd = true;

    const sessionOptions: OrtType.InferenceSession.SessionOptions = {
      executionProviders: ["wasm"],
      graphOptimizationLevel: "all",
    };

    const [detSess, recSess] = await Promise.all([
      ort.InferenceSession.create(
        `${normalizedOrigin}/models/scrfd_2.5g_bnkps.onnx`,
        sessionOptions,
      ),
      ort.InferenceSession.create(
        `${normalizedOrigin}/models/w600k_mbf.onnx`,
        sessionOptions,
      ),
    ]);

    state.ort = ort;
    state.scrfd = detSess;
    state.arcface = recSess;
  })();

  try {
    await state.initPromise;
  } catch (err) {
    state.initPromise = null;
    throw err;
  }
}

function l2Normalize(vec: Float32Array): Float32Array {
  let sumSq = 0;
  for (let i = 0; i < vec.length; i++) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq) || 1;
  const out = new Float32Array(vec.length);
  for (let i = 0; i < vec.length; i++) {
    out[i] = vec[i] / norm;
  }
  return out;
}

function computeSimilarityTransform(
  srcPts: Array<[number, number]>,
  dstPts: Array<[number, number]>,
): { a: number; b: number; tx: number; ty: number } {
  const n = srcPts.length;
  let sx = 0;
  let sy = 0;
  let dx = 0;
  let dy = 0;
  for (let i = 0; i < n; i++) {
    sx += srcPts[i][0];
    sy += srcPts[i][1];
    dx += dstPts[i][0];
    dy += dstPts[i][1];
  }
  sx /= n;
  sy /= n;
  dx /= n;
  dy /= n;

  let denom = 0;
  let aNum = 0;
  let bNum = 0;
  for (let i = 0; i < n; i++) {
    const x = srcPts[i][0] - sx;
    const y = srcPts[i][1] - sy;
    const u = dstPts[i][0] - dx;
    const v = dstPts[i][1] - dy;
    denom += x * x + y * y;
    aNum += x * u + y * v;
    bNum += x * v - y * u;
  }

  const safeDenom = denom || 1e-6;
  const a = aNum / safeDenom;
  const b = bNum / safeDenom;
  const tx = dx - (a * sx - b * sy);
  const ty = dy - (b * sx + a * sy);
  return { a, b, tx, ty };
}

function applyNms(dets: RawDetection[], iouThresh = 0.4): RawDetection[] {
  dets.sort((a, b) => b.score - a.score);
  const keep: RawDetection[] = [];

  for (let i = 0; i < dets.length; i++) {
    const a = dets[i];
    const areaA = Math.max(0, a.x2 - a.x1 + 1) * Math.max(0, a.y2 - a.y1 + 1);
    let suppressed = false;

    for (let j = 0; j < keep.length; j++) {
      const b = keep[j];
      const xx1 = Math.max(a.x1, b.x1);
      const yy1 = Math.max(a.y1, b.y1);
      const xx2 = Math.min(a.x2, b.x2);
      const yy2 = Math.min(a.y2, b.y2);
      const w = Math.max(0, xx2 - xx1 + 1);
      const h = Math.max(0, yy2 - yy1 + 1);
      const inter = w * h;
      const areaB =
        Math.max(0, b.x2 - b.x1 + 1) * Math.max(0, b.y2 - b.y1 + 1);
      const union = areaA + areaB - inter;
      if (union > 0 && inter / union > iouThresh) {
        suppressed = true;
        break;
      }
    }

    if (!suppressed) {
      keep.push(a);
    }
  }

  return keep;
}

async function detectWithScrfd(
  state: FacePipelineState,
  factory: CanvasFactory,
  input: CanvasSource,
  srcW: number,
  srcH: number,
  inputSize: number,
  scoreThreshold: number,
): Promise<RawDetection[]> {
  const ort = state.ort!;
  const session = state.scrfd!;

  const ratio = srcH / srcW;
  const newW = ratio > 1 ? Math.round(inputSize / ratio) : inputSize;
  const newH = ratio > 1 ? inputSize : Math.round(inputSize * ratio);
  const detScale = newH / srcH;

  const ctx = getDetContext(state, factory, inputSize);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = "#000000";
  ctx.fillRect(0, 0, inputSize, inputSize);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(input, 0, 0, newW, newH);

  const { data } = ctx.getImageData(0, 0, inputSize, inputSize);
  const area = inputSize * inputSize;
  const tensorData = new Float32Array(3 * area);

  for (let i = 0; i < area; i++) {
    const px = i * 4;
    tensorData[i] = (data[px] - 127.5) / 128.0;
    tensorData[area + i] = (data[px + 1] - 127.5) / 128.0;
    tensorData[2 * area + i] = (data[px + 2] - 127.5) / 128.0;
  }

  const inputTensor = new ort.Tensor("float32", tensorData, [
    1,
    3,
    inputSize,
    inputSize,
  ]);
  const outputMap = await session.run({ [session.inputNames[0]]: inputTensor });
  const outputs = session.outputNames.map((name) => outputMap[name]);

  const fmc = SCRFD_STRIDES.length;
  const candidates: RawDetection[] = [];

  for (let idx = 0; idx < fmc; idx++) {
    const stride = SCRFD_STRIDES[idx];
    const scores = outputs[idx].data as Float32Array;
    const bboxes = outputs[idx + fmc].data as Float32Array;
    const kpss = outputs[idx + fmc * 2].data as Float32Array;

    const fh = Math.floor(inputSize / stride);
    const fw = Math.floor(inputSize / stride);
    let anchorIdx = 0;

    for (let y = 0; y < fh; y++) {
      const cy = y * stride;
      for (let x = 0; x < fw; x++) {
        const cx = x * stride;
        for (let a = 0; a < SCRFD_NUM_ANCHORS; a++) {
          const score = scores[anchorIdx];
          if (score >= scoreThreshold) {
            const bBase = anchorIdx * 4;
            const kBase = anchorIdx * 10;

            const x1 = Math.max(
              0,
              Math.min(srcW, (cx - bboxes[bBase] * stride) / detScale),
            );
            const y1 = Math.max(
              0,
              Math.min(srcH, (cy - bboxes[bBase + 1] * stride) / detScale),
            );
            const x2 = Math.max(
              0,
              Math.min(srcW, (cx + bboxes[bBase + 2] * stride) / detScale),
            );
            const y2 = Math.max(
              0,
              Math.min(srcH, (cy + bboxes[bBase + 3] * stride) / detScale),
            );

            const kps: Array<[number, number]> = [];
            for (let k = 0; k < 5; k++) {
              kps.push([
                (cx + kpss[kBase + k * 2] * stride) / detScale,
                (cy + kpss[kBase + k * 2 + 1] * stride) / detScale,
              ]);
            }

            candidates.push({ x1, y1, x2, y2, score, kps });
          }
          anchorIdx++;
        }
      }
    }
  }

  return applyNms(candidates, 0.4);
}

function filterValidDetections(dets: RawDetection[]): RawDetection[] {
  return dets.filter((det) => {
    const w = det.x2 - det.x1;
    const h = det.y2 - det.y1;
    if (w < 12 || h < 12) return false;

    const aspect = w / h;
    if (aspect < 0.42 || aspect > 1.75) return false;

    const [leftEye, rightEye, , leftMouth, rightMouth] = det.kps;
    const eyeSpan = Math.hypot(
      rightEye[0] - leftEye[0],
      rightEye[1] - leftEye[1],
    );
    const mouthMidY = (leftMouth[1] + rightMouth[1]) / 2;
    const eyeMidY = (leftEye[1] + rightEye[1]) / 2;
    if (eyeSpan < w * 0.12 && Math.abs(mouthMidY - eyeMidY) < h * 0.12) {
      return false;
    }

    return true;
  });
}

async function runSingleArcFaceChip(
  ort: typeof OrtType,
  session: OrtType.InferenceSession,
  pixels: Uint8ClampedArray,
  flipped: boolean,
): Promise<Float32Array> {
  const area = ARCFACE_INPUT_SIZE * ARCFACE_INPUT_SIZE;
  const tensorData = new Float32Array(3 * area);

  if (!flipped) {
    for (let i = 0; i < area; i++) {
      const px = i * 4;
      tensorData[i] = (pixels[px] - 127.5) / 127.5;
      tensorData[area + i] = (pixels[px + 1] - 127.5) / 127.5;
      tensorData[2 * area + i] = (pixels[px + 2] - 127.5) / 127.5;
    }
  } else {
    for (let y = 0; y < ARCFACE_INPUT_SIZE; y++) {
      for (let x = 0; x < ARCFACE_INPUT_SIZE; x++) {
        const srcPx =
          (y * ARCFACE_INPUT_SIZE + (ARCFACE_INPUT_SIZE - 1 - x)) * 4;
        const dstIdx = y * ARCFACE_INPUT_SIZE + x;
        tensorData[dstIdx] = (pixels[srcPx] - 127.5) / 127.5;
        tensorData[area + dstIdx] = (pixels[srcPx + 1] - 127.5) / 127.5;
        tensorData[2 * area + dstIdx] = (pixels[srcPx + 2] - 127.5) / 127.5;
      }
    }
  }

  // Keep batch=1 to match w600k_mbf.onnx's exported [1, 512] output contract cleanly
  const inputTensor = new ort.Tensor("float32", tensorData, [
    1,
    3,
    ARCFACE_INPUT_SIZE,
    ARCFACE_INPUT_SIZE,
  ]);
  const outputMap = await session.run({ [session.inputNames[0]]: inputTensor });
  const raw = outputMap[session.outputNames[0]].data as Float32Array;
  return l2Normalize(raw.slice(0, EMBEDDING_DIM));
}

async function embedAlignedFaces(
  state: FacePipelineState,
  factory: CanvasFactory,
  input: CanvasSource,
  dets: RawDetection[],
  useFlipTta: boolean,
): Promise<Float32Array[]> {
  if (dets.length === 0) return [];
  const ort = state.ort!;
  const session = state.arcface!;

  const ctx = getAlignContext(state, factory);
  const embeddings: Float32Array[] = [];

  for (let idx = 0; idx < dets.length; idx++) {
    const { a, b, tx, ty } = computeSimilarityTransform(
      dets[idx].kps,
      ARCFACE_DST,
    );
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, ARCFACE_INPUT_SIZE, ARCFACE_INPUT_SIZE);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.setTransform(a, b, -b, a, tx, ty);
    ctx.drawImage(input, 0, 0);

    const { data } = ctx.getImageData(
      0,
      0,
      ARCFACE_INPUT_SIZE,
      ARCFACE_INPUT_SIZE,
    );

    const v1 = await runSingleArcFaceChip(ort, session, data, false);
    if (!useFlipTta) {
      embeddings.push(v1);
    } else {
      const v2 = await runSingleArcFaceChip(ort, session, data, true);
      const combined = new Float32Array(EMBEDDING_DIM);
      for (let d = 0; d < EMBEDDING_DIM; d++) {
        combined[d] = v1[d] + v2[d];
      }
      embeddings.push(l2Normalize(combined));
    }
  }

  return embeddings;
}

export async function runPrimaryTargetExtraction(
  state: FacePipelineState,
  factory: CanvasFactory,
  baseOrigin: string,
  input: CanvasSource,
): Promise<Float32Array | null> {
  return withLock(state, async () => {
    await initPipeline(state, baseOrigin);
    const { width, height } = getSourceDimensions(input);
    if (width === 0 || height === 0) return null;

    let dets = filterValidDetections(
      await detectWithScrfd(state, factory, input, width, height, 800, 0.38),
    );

    if (dets.length === 0) {
      dets = filterValidDetections(
        await detectWithScrfd(state, factory, input, width, height, 1024, 0.22),
      );
    }

    if (dets.length === 0) return null;

    const primary = dets.reduce((best, curr) => {
      const bestArea = (best.x2 - best.x1) * (best.y2 - best.y1) * best.score;
      const currArea = (curr.x2 - curr.x1) * (curr.y2 - curr.y1) * curr.score;
      return currArea > bestArea ? curr : best;
    });

    // Always use Flip-TTA for the 1-3 target reference selfies for maximum pose/lighting resilience
    const [descriptor] = await embedAlignedFaces(
      state,
      factory,
      input,
      [primary],
      true,
    );
    return descriptor || null;
  });
}

export async function runAllFacesExtraction(
  state: FacePipelineState,
  factory: CanvasFactory,
  baseOrigin: string,
  input: CanvasSource,
  mode: ScanQualityMode = "high",
): Promise<FaceDetail[]> {
  return withLock(state, async () => {
    await initPipeline(state, baseOrigin);
    const { width, height } = getSourceDimensions(input);
    if (width === 0 || height === 0) return [];

    const maxSide = Math.max(width, height);
    const detSize =
      mode === "balanced" ? 640 : maxSide >= 720 ? 800 : 640;

    let dets = filterValidDetections(
      await detectWithScrfd(state, factory, input, width, height, detSize, 0.34),
    );

    if (mode === "high" && dets.length === 0 && maxSide >= 900) {
      dets = filterValidDetections(
        await detectWithScrfd(state, factory, input, width, height, 1024, 0.28),
      );
    }

    if (dets.length === 0) return [];

    // Single-pass batched ArcFace during album scanning halves compute cost with negligible score delta
    const embeddings = await embedAlignedFaces(
      state,
      factory,
      input,
      dets,
      false,
    );

    return dets.map((det, idx) => ({
      descriptor: embeddings[idx],
      box: {
        x: Math.round(det.x1),
        y: Math.round(det.y1),
        width: Math.round(det.x2 - det.x1),
        height: Math.round(det.y2 - det.y1),
        imageWidth: width,
        imageHeight: height,
      },
    }));
  });
}

export function cosineDistance(
  desc1: Float32Array,
  desc2: Float32Array,
): number {
  const len = Math.min(desc1.length, desc2.length);
  if (len === 0) return 2;

  let dot = 0;
  let norm1 = 0;
  let norm2 = 0;
  for (let i = 0; i < len; i++) {
    const a = desc1[i];
    const b = desc2[i];
    dot += a * b;
    norm1 += a * a;
    norm2 += b * b;
  }

  const denom = Math.sqrt(norm1 * norm2);
  if (denom === 0) return 2;

  const similarity = dot / denom;
  return Math.max(0, Math.min(2, 1 - similarity));
}
