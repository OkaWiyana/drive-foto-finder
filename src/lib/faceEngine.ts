import {
  createPipelineState,
  initPipeline,
  runPrimaryTargetExtraction,
  runAllFacesExtraction,
  cosineDistance,
  type CanvasFactory,
  type CanvasSource,
  type FaceDetail,
  type ScanQualityMode,
} from "@/lib/faceCore";

export type { FaceDetail, ScanQualityMode };
export type FaceSource = HTMLImageElement | HTMLVideoElement | HTMLCanvasElement;
export { cosineDistance };

const fallbackState = createPipelineState();
const htmlCanvasFactory: CanvasFactory = {
  create: (width, height) => {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    return c;
  },
};

let workerInstance: Worker | null = null;
let workerFailed = false;
let workerReady = false;
let workerMsgId = 0;
let workerInitPromise: Promise<void> | null = null;

const pendingRequests = new Map<
  number,
  {
    resolve: (val: unknown) => void;
    reject: (err: Error) => void;
  }
>();

function canUseOffscreenWorker(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof Worker !== "undefined" &&
    typeof OffscreenCanvas !== "undefined" &&
    typeof createImageBitmap === "function" &&
    !workerFailed
  );
}

function getOrCreateWorker(): Worker | null {
  if (!canUseOffscreenWorker()) return null;
  if (workerInstance) return workerInstance;

  try {
    const w = new Worker(
      new URL("../workers/faceWorker.ts", import.meta.url),
      { type: "module" },
    );

    w.onmessage = (event: MessageEvent) => {
      const { id, ok, error, ...rest } = event.data || {};
      const entry = pendingRequests.get(id);
      if (!entry) return;
      pendingRequests.delete(id);
      if (ok) {
        entry.resolve(rest);
      } else {
        entry.reject(new Error(error || "Worker AI gagal memproses."));
      }
    };

    w.onerror = () => {
      workerFailed = true;
      workerReady = false;
      workerInitPromise = null;
      for (const [, entry] of pendingRequests) {
        entry.reject(new Error("Worker AI terhenti, beralih ke mode standar."));
      }
      pendingRequests.clear();
      workerInstance = null;
    };

    workerInstance = w;
    return w;
  } catch {
    workerFailed = true;
    return null;
  }
}

function callWorker<T>(
  payload: Record<string, unknown>,
  transfer: Transferable[] = [],
): Promise<T> {
  const worker = getOrCreateWorker();
  if (!worker) {
    return Promise.reject(new Error("Web Worker tidak tersedia."));
  }

  return new Promise<T>((resolve, reject) => {
    const id = ++workerMsgId;
    pendingRequests.set(id, {
      resolve: resolve as (val: unknown) => void,
      reject,
    });
    worker.postMessage({ id, ...payload }, transfer);
  });
}

export async function ensureFaceEngineReady(): Promise<void> {
  if (workerReady || fallbackState.scrfd) return;

  const origin = window.location.origin;

  if (canUseOffscreenWorker()) {
    if (!workerInitPromise) {
      workerInitPromise = callWorker({ type: "init", origin })
        .then(() => {
          workerReady = true;
        })
        .catch(async (err) => {
          workerInitPromise = null;
          workerFailed = true;
          console.warn(
            "Web Worker ONNX fallback ke main thread:",
            err instanceof Error ? err.message : err,
          );
          await initPipeline(fallbackState, origin);
        });
    }
    return workerInitPromise;
  }

  await initPipeline(fallbackState, origin);
}

export function isFaceEngineLoaded(): boolean {
  return workerReady || Boolean(fallbackState.scrfd && fallbackState.arcface);
}

export async function extractPrimaryTargetDescriptor(
  input: FaceSource,
): Promise<Float32Array | null> {
  await ensureFaceEngineReady();
  const origin = window.location.origin;

  if (canUseOffscreenWorker() && workerReady) {
    try {
      const bitmap = await createImageBitmap(input);
      const res = await callWorker<{ descriptor: Float32Array | null }>(
        { type: "extractSingle", origin, bitmap },
        [bitmap],
      );
      return res.descriptor;
    } catch {
      // Fallback cleanly to main thread if createImageBitmap or worker fails on exotic inputs
    }
  }

  return runPrimaryTargetExtraction(
    fallbackState,
    htmlCanvasFactory,
    origin,
    input,
  );
}

export async function extractAllFaceDetails(
  input: CanvasSource,
  mode: ScanQualityMode = "high",
): Promise<FaceDetail[]> {
  await ensureFaceEngineReady();
  const origin = window.location.origin;

  if (canUseOffscreenWorker() && workerReady) {
    try {
      const bitmap =
        typeof ImageBitmap !== "undefined" && input instanceof ImageBitmap
          ? input
          : await createImageBitmap(input);
      const res = await callWorker<{ faces: FaceDetail[] }>(
        { type: "extractAll", origin, bitmap, mode },
        [bitmap],
      );
      return res.faces;
    } catch {
      // Fallback to main thread
    }
  }

  return runAllFacesExtraction(
    fallbackState,
    htmlCanvasFactory,
    origin,
    input,
    mode,
  );
}

export function getRecommendedScanMode(): ScanQualityMode {
  if (typeof window === "undefined") return "high";
  const isCoarsePointer =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(pointer: coarse)").matches;
  const lowCores =
    typeof navigator !== "undefined" &&
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;
  return isCoarsePointer || lowCores ? "balanced" : "high";
}
