"use client";

import { useState, useRef, useEffect } from "react";
import { DriveFile, distanceToConfidence, getProxyImageUrl } from "@/lib/drive";
import {
  getCachedFaces,
  setCachedFaces,
  clearAllDescriptorCache,
} from "@/lib/cache";
import {
  getRecommendedScanMode,
  type FaceDetail,
  type ScanQualityMode,
} from "@/lib/faceEngine";
import type { CanvasSource } from "@/lib/faceCore";
import { MatchedPhoto, DetectedFaceBox } from "@/components/PhotoCard";
import { TargetFaceItem } from "@/components/CameraCapture";

interface UsePhotoScannerOptions {
  extractAllFaces: (
    image: CanvasSource,
    mode?: ScanQualityMode,
  ) => Promise<FaceDetail[]>;
  calculateDistance: (
    descriptor1: Float32Array,
    descriptor2: Float32Array,
  ) => number;
  confirmClearText?: string;
  clearedAlertText?: string;
}

async function fetchDecodableImage(
  url: string,
  signal: AbortSignal,
): Promise<CanvasSource> {
  const res = await fetch(url, { signal });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const blob = await res.blob();
  if (signal.aborted) {
    throw new DOMException("Aborted", "AbortError");
  }

  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob);
    } catch {
      // Fallback to HTMLImageElement if createImageBitmap struggles on an unusual format
    }
  }

  const objectUrl = URL.createObjectURL(blob);
  try {
    return await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Gagal mendekode gambar"));
      image.src = objectUrl;
    });
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function usePhotoScanner({
  extractAllFaces,
  calculateDistance,
  confirmClearText = "Hapus seluruh data pencarian yang tersimpan di browser ini?",
  clearedAlertText = "Data pencarian tersimpan berhasil dibersihkan.",
}: UsePhotoScannerOptions) {
  const [isScanning, setIsScanning] = useState(false);
  const [isScanFinished, setIsScanFinished] = useState(false);
  const [scannedCount, setScannedCount] = useState(0);
  const [cachedCount, setCachedCount] = useState(0);
  const [matchedPhotos, setMatchedPhotos] = useState<MatchedPhoto[]>([]);
  const [similarityThreshold, setSimilarityThreshold] = useState<number>(0.64);
  const [scanMode, setScanMode] = useState<ScanQualityMode>("high");
  const [etaSeconds, setEtaSeconds] = useState<number | null>(null);
  const [photosPerSecond, setPhotosPerSecond] = useState<number | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);
  const allScanResultsRef = useRef<
    Array<{
      file: DriveFile;
      distance: number;
      detectedFaces: DetectedFaceBox[];
    }>
  >([]);

  // Sync mobile-friendly default mode once on mount without causing SSR hydration mismatch
  useEffect(() => {
    setScanMode(getRecommendedScanMode());
  }, []);

  // Dynamically re-filter matched photos when similarity threshold is adjusted
  useEffect(() => {
    if (allScanResultsRef.current.length > 0 && !isScanning) {
      const updated = allScanResultsRef.current
        .map((item) => ({
          ...item,
          detectedFaces: item.detectedFaces.map((f) => ({
            ...f,
            isMatch: f.distance <= similarityThreshold,
          })),
        }))
        .filter((item) => item.distance <= similarityThreshold)
        .sort((a, b) => a.distance - b.distance);

      setMatchedPhotos(updated);
    }
  }, [similarityThreshold, isScanning]);

  const resetScan = () => {
    setMatchedPhotos([]);
    setScannedCount(0);
    setCachedCount(0);
    setIsScanFinished(false);
    setEtaSeconds(null);
    setPhotosPerSecond(null);
    allScanResultsRef.current = [];
  };

  const startScan = async (
    driveFiles: DriveFile[],
    targetFaces: TargetFaceItem[],
  ) => {
    const targetDescriptors = targetFaces.map((f) => f.descriptor);
    if (targetDescriptors.length === 0 || driveFiles.length === 0) return;

    const activeMode = scanMode;
    const imageSize = activeMode === "balanced" ? 800 : 1024;

    setIsScanning(true);
    setIsScanFinished(false);
    setScannedCount(0);
    setCachedCount(0);
    setMatchedPhotos([]);
    setEtaSeconds(null);
    setPhotosPerSecond(null);
    allScanResultsRef.current = [];

    // Yield briefly so React renders the scanning panel before worker setup
    await new Promise((resolve) => setTimeout(resolve, 60));

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    const CONCURRENCY = 3;
    let nextIndex = 0;
    let completed = 0;
    let uncachedProcessed = 0;
    const total = driveFiles.length;
    const scanStartTime = performance.now();

    const updateProgressMetrics = (usedCache: boolean) => {
      completed += 1;
      if (!usedCache) {
        uncachedProcessed += 1;
      }
      setScannedCount(completed);

      const elapsedSec = (performance.now() - scanStartTime) / 1000;
      if (completed >= 3 && elapsedSec > 0.5) {
        const rate = completed / elapsedSec;
        const remaining = total - completed;
        setPhotosPerSecond(Number(rate.toFixed(1)));
        // Only display ETA while actively scanning remaining files
        if (remaining > 0 && uncachedProcessed > 0) {
          setEtaSeconds(Math.max(1, Math.round(remaining / rate)));
        } else {
          setEtaSeconds(null);
        }
      }
    };

    const processFile = async (file: DriveFile) => {
      if (abortController.signal.aborted) return;

      let usedCache = false;
      try {
        let faces: FaceDetail[] | null = await getCachedFaces(
          file.id,
          activeMode,
        );

        if (faces === null) {
          const proxyUrl = getProxyImageUrl(file.id, imageSize);
          const source = await fetchDecodableImage(
            proxyUrl,
            abortController.signal,
          );

          if (abortController.signal.aborted) {
            if (typeof ImageBitmap !== "undefined" && source instanceof ImageBitmap) {
              source.close();
            }
            return;
          }

          faces = await extractAllFaces(source, activeMode);
          await setCachedFaces(file.id, faces, activeMode);
        } else {
          usedCache = true;
          setCachedCount((prev) => prev + 1);
        }

        if (abortController.signal.aborted || !faces) return;

        const detectedFaces: DetectedFaceBox[] = faces.map((face) => {
          let minDistanceForFace = Infinity;
          for (const targetDesc of targetDescriptors) {
            const d = calculateDistance(targetDesc, face.descriptor);
            if (d < minDistanceForFace) minDistanceForFace = d;
          }
          return {
            box: face.box,
            distance: minDistanceForFace,
            confidence: distanceToConfidence(minDistanceForFace),
            isMatch: minDistanceForFace <= similarityThreshold,
          };
        });

        let bestDistance = Infinity;
        for (const df of detectedFaces) {
          if (df.distance < bestDistance) {
            bestDistance = df.distance;
          }
        }

        allScanResultsRef.current.push({
          file,
          distance: bestDistance,
          detectedFaces,
        });

        if (bestDistance <= similarityThreshold) {
          setMatchedPhotos((prev) => {
            const next = [
              ...prev,
              {
                file,
                distance: bestDistance,
                detectedFaces,
              },
            ];
            return next.sort((a, b) => a.distance - b.distance);
          });
        }
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        console.warn(`Peringatan pemindaian ${file.name}:`, err);
      } finally {
        if (!abortController.signal.aborted) {
          updateProgressMetrics(usedCache);
        }
      }
    };

    const workers = Array.from({ length: CONCURRENCY }, async () => {
      while (nextIndex < total && !abortController.signal.aborted) {
        const currentIndex = nextIndex++;
        await processFile(driveFiles[currentIndex]);
      }
    });

    await Promise.all(workers);
    setEtaSeconds(null);
    setIsScanning(false);
    setIsScanFinished(true);
  };

  const stopScan = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      setEtaSeconds(null);
      setIsScanning(false);
    }
  };

  const clearCache = async () => {
    if (window.confirm(confirmClearText)) {
      await clearAllDescriptorCache();
      setCachedCount(0);
      alert(clearedAlertText);
    }
  };

  return {
    isScanning,
    isScanFinished,
    scannedCount,
    cachedCount,
    matchedPhotos,
    similarityThreshold,
    setSimilarityThreshold,
    scanMode,
    setScanMode,
    etaSeconds,
    photosPerSecond,
    startScan,
    stopScan,
    clearCache,
    resetScan,
  };
}
