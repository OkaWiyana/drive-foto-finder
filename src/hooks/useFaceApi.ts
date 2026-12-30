"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  ensureFaceEngineReady,
  isFaceEngineLoaded,
  extractPrimaryTargetDescriptor,
  extractAllFaceDetails,
  cosineDistance,
  type FaceDetail,
  type FaceSource,
  type ScanQualityMode,
} from "@/lib/faceEngine";
import type { CanvasSource } from "@/lib/faceCore";

export type { FaceDetail, ScanQualityMode };

export function useFaceApi() {
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [isModelLoaded, setIsModelLoaded] = useState(false);
  const [modelError, setModelError] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const loadModels = useCallback(async (): Promise<boolean> => {
    if (isFaceEngineLoaded()) {
      if (isMounted.current) {
        setIsModelLoaded(true);
        setIsModelLoading(false);
      }
      return true;
    }

    if (isMounted.current) {
      setIsModelLoading(true);
      setModelError(null);
    }

    try {
      await ensureFaceEngineReady();
      if (isMounted.current) {
        setIsModelLoaded(true);
        setIsModelLoading(false);
      }
      return true;
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat model AI ONNX.";
      if (isMounted.current) {
        setModelError(message);
        setIsModelLoading(false);
      }
      return false;
    }
  }, []);

  // Defer model loading until idle or user interaction to optimize initial page load & PageSpeed metrics
  useEffect(() => {
    let timerId: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    const triggerLoad = () => {
      window.removeEventListener("pointerdown", triggerLoad);
      window.removeEventListener("keydown", triggerLoad);
      window.removeEventListener("touchstart", triggerLoad);
      if (timerId) clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
      loadModels();
    };

    window.addEventListener("pointerdown", triggerLoad, {
      once: true,
      passive: true,
    });
    window.addEventListener("keydown", triggerLoad, {
      once: true,
      passive: true,
    });
    window.addEventListener("touchstart", triggerLoad, {
      once: true,
      passive: true,
    });

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(
        () => {
          timerId = setTimeout(triggerLoad, 2500);
        },
        { timeout: 4000 },
      );
    } else {
      timerId = setTimeout(triggerLoad, 2500);
    }

    return () => {
      window.removeEventListener("pointerdown", triggerLoad);
      window.removeEventListener("keydown", triggerLoad);
      window.removeEventListener("touchstart", triggerLoad);
      if (timerId) clearTimeout(timerId);
      if (idleId && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId);
      }
    };
  }, [loadModels]);

  const extractSingleDescriptor = useCallback(
    async (input: FaceSource): Promise<Float32Array | null> => {
      if (!isFaceEngineLoaded()) {
        await loadModels();
      }
      return extractPrimaryTargetDescriptor(input);
    },
    [loadModels],
  );

  const extractAllFaces = useCallback(
    async (
      input: CanvasSource,
      mode: ScanQualityMode = "high",
    ): Promise<FaceDetail[]> => {
      if (!isFaceEngineLoaded()) {
        await loadModels();
      }
      return extractAllFaceDetails(input, mode);
    },
    [loadModels],
  );

  const extractAllDescriptors = useCallback(
    async (
      input: CanvasSource,
      mode: ScanQualityMode = "high",
    ): Promise<Float32Array[]> => {
      const faces = await extractAllFaces(input, mode);
      return faces.map((f) => f.descriptor);
    },
    [extractAllFaces],
  );

  const calculateDistance = useCallback(
    (desc1: Float32Array, desc2: Float32Array): number => {
      return cosineDistance(desc1, desc2);
    },
    [],
  );

  return {
    isModelLoading,
    isModelLoaded,
    modelError,
    loadModels,
    extractSingleDescriptor,
    extractAllFaces,
    extractAllDescriptors,
    calculateDistance,
  };
}
