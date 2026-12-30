import { get, set, keys, del } from "idb-keyval";
import type { FaceDetail, ScanQualityMode } from "@/lib/faceEngine";

const CACHE_BASE_PREFIX = "drive_face_v7_";

function getModePrefix(mode: ScanQualityMode): string {
  return mode === "balanced"
    ? `${CACHE_BASE_PREFIX}fast_`
    : `${CACHE_BASE_PREFIX}arcface_`;
}

interface RawCachedItem {
  descriptor: number[];
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    imageWidth: number;
    imageHeight: number;
  };
}

export async function getCachedFaces(
  fileId: string,
  mode: ScanQualityMode = "high",
): Promise<FaceDetail[] | null> {
  try {
    // High-quality cache always satisfies balanced-mode lookups without rescanning
    const keysToCheck =
      mode === "balanced"
        ? [`${getModePrefix("high")}${fileId}`, `${getModePrefix("balanced")}${fileId}`]
        : [`${getModePrefix("high")}${fileId}`];

    for (const cacheKey of keysToCheck) {
      const raw = await get<RawCachedItem[]>(cacheKey);
      if (raw !== undefined && Array.isArray(raw)) {
        return raw.map((item) => ({
          descriptor: new Float32Array(item.descriptor),
          box: item.box,
        }));
      }
    }
  } catch (err) {
    console.warn("Gagal membaca cache IndexedDB:", err);
  }
  return null;
}

export async function setCachedFaces(
  fileId: string,
  faces: FaceDetail[],
  mode: ScanQualityMode = "high",
): Promise<void> {
  try {
    const raw: RawCachedItem[] = faces.map((f) => ({
      descriptor: Array.from(f.descriptor),
      box: f.box,
    }));
    await set(`${getModePrefix(mode)}${fileId}`, raw);
  } catch (err) {
    console.warn("Gagal menyimpan cache IndexedDB:", err);
  }
}

export async function clearAllDescriptorCache(): Promise<void> {
  try {
    const allKeys = await keys();
    const faceKeys = allKeys.filter(
      (k) => typeof k === "string" && k.startsWith(CACHE_BASE_PREFIX),
    );
    await Promise.all(faceKeys.map((k) => del(k)));
  } catch (err) {
    console.warn("Gagal membersihkan cache IndexedDB:", err);
  }
}
