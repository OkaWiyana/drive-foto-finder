import {
  createPipelineState,
  initPipeline,
  runPrimaryTargetExtraction,
  runAllFacesExtraction,
  type CanvasFactory,
  type ScanQualityMode,
} from "@/lib/faceCore";

const state = createPipelineState();

const offscreenFactory: CanvasFactory = {
  create: (width, height) => new OffscreenCanvas(width, height),
};

type WorkerRequest =
  | { id: number; type: "init"; origin: string }
  | { id: number; type: "extractSingle"; origin: string; bitmap: ImageBitmap }
  | {
      id: number;
      type: "extractAll";
      origin: string;
      bitmap: ImageBitmap;
      mode: ScanQualityMode;
    };

interface WorkerGlobalLike {
  postMessage: (message: unknown, transfer?: Transferable[]) => void;
  onmessage: ((event: MessageEvent<WorkerRequest>) => void) | null;
}

const workerSelf = self as unknown as WorkerGlobalLike;

workerSelf.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const msg = event.data;
  try {
    if (msg.type === "init") {
      await initPipeline(state, msg.origin);
      workerSelf.postMessage({ id: msg.id, ok: true });
      return;
    }

    if (msg.type === "extractSingle") {
      try {
        const descriptor = await runPrimaryTargetExtraction(
          state,
          offscreenFactory,
          msg.origin,
          msg.bitmap,
        );
        if (descriptor) {
          workerSelf.postMessage(
            { id: msg.id, ok: true, descriptor },
            [descriptor.buffer as ArrayBuffer],
          );
        } else {
          workerSelf.postMessage({ id: msg.id, ok: true, descriptor: null });
        }
      } finally {
        msg.bitmap.close();
      }
      return;
    }

    if (msg.type === "extractAll") {
      try {
        const faces = await runAllFacesExtraction(
          state,
          offscreenFactory,
          msg.origin,
          msg.bitmap,
          msg.mode,
        );
        const transferables: Transferable[] = faces.map(
          (f) => f.descriptor.buffer as ArrayBuffer,
        );
        workerSelf.postMessage(
          { id: msg.id, ok: true, faces },
          transferables,
        );
      } finally {
        msg.bitmap.close();
      }
    }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Terjadi kesalahan worker AI.";
    workerSelf.postMessage({ id: msg.id, ok: false, error: message });
  }
};
