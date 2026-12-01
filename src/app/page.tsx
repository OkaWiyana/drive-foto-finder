"use client";

import React, { useRef, useState } from "react";
import { FolderSearch, Info, Coffee, MessageSquare } from "lucide-react";
import { DriveFile, extractFolderId } from "@/lib/drive";
import { SAWERIA_URL, FEEDBACK_FORM_URL } from "@/lib/links";
import { useFaceApi } from "@/hooks/useFaceApi";
import { usePhotoScanner } from "@/hooks/usePhotoScanner";
import { CameraCapture, TargetFaceItem } from "@/components/CameraCapture";
import { DriveInput } from "@/components/DriveInput";
import { ScanningProgress } from "@/components/ScanningProgress";
import { PhotoCard, MatchedPhoto } from "@/components/PhotoCard";
import { PhotoPreviewModal } from "@/components/PhotoPreviewModal";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ScanControlPanel } from "@/components/ScanControlPanel";
import { FaqAndGuideSection } from "@/components/FaqAndGuideSection";

export default function HomePage() {
  // Drive State
  const [driveUrl, setDriveUrl] = useState("");
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [driveFilesCount, setDriveFilesCount] = useState<number | null>(null);
  const [isFetchingFiles, setIsFetchingFiles] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [totalFoldersFound, setTotalFoldersFound] = useState<number>(1);

  // Face API Hook
  const {
    isModelLoading,
    isModelLoaded,
    modelError,
    loadModels,
    extractSingleDescriptor,
    extractAllFaces,
    calculateDistance,
  } = useFaceApi();

  // Multi-Angle Target Faces State
  const [targetFaces, setTargetFaces] = useState<TargetFaceItem[]>([]);
  const [detectionStatus, setDetectionStatus] = useState<
    "idle" | "detecting" | "success" | "error"
  >("idle");
  const [detectionError, setDetectionError] = useState<string | null>(null);

  // Scanner Hook
  const {
    isScanning,
    isScanFinished,
    scannedCount,
    cachedCount,
    matchedPhotos,
    similarityThreshold,
    setSimilarityThreshold,
    startScan,
    stopScan,
    clearCache,
    resetScan,
  } = usePhotoScanner({
    extractAllFaces,
    calculateDistance,
  });

  // UI Control State
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [scanValidationWarning, setScanValidationWarning] = useState<
    string | null
  >(null);
  const [previewPhoto, setPreviewPhoto] = useState<MatchedPhoto | null>(null);

  const fetchAbortRef = useRef<AbortController | null>(null);

  // 1. Fetch files from Drive across all pages and subfolders
  const handleCancelFetch = () => {
    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
      setIsFetchingFiles(false);
    }
  };

  const handleFetchFiles = async () => {
    const folderId = extractFolderId(driveUrl);
    if (!folderId) {
      setDriveError(
        "Format link tidak dikenali. Pastikan format link seperti: https://drive.google.com/drive/folders/...",
      );
      return;
    }

    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
    }
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setIsFetchingFiles(true);
    setDriveError(null);
    setDriveFiles([]);
    setDriveFilesCount(null);
    setTotalFoldersFound(1);
    resetScan();
    setScanValidationWarning(null);

    const MAX_FOLDERS = 100;
    const MAX_PAGES = 100; // up to ~100,000 items

    const queue: Array<{ folderId: string; pageToken?: string }> = [
      { folderId },
    ];
    const discoveredFolders = new Set<string>([folderId]);
    const scannedFolderIds = new Set<string>();
    const seenFileIds = new Set<string>();
    const collectedFiles: DriveFile[] = [];
    let pagesFetched = 0;

    try {
      while (queue.length > 0 && pagesFetched < MAX_PAGES) {
        if (controller.signal.aborted) break;

        const task = queue.shift()!;
        if (!scannedFolderIds.has(task.folderId)) {
          if (scannedFolderIds.size >= MAX_FOLDERS) continue;
          scannedFolderIds.add(task.folderId);
        }

        const params = new URLSearchParams({ folderId: task.folderId });
        if (task.pageToken) {
          params.set("pageToken", task.pageToken);
        }

        const res = await fetch(`/api/drive/files?${params.toString()}`, {
          signal: controller.signal,
        });
        const data = await res.json();

        if (!res.ok || !data.success) {
          // Only abort immediately if the root folder's first page fails
          if (task.folderId === folderId && !task.pageToken) {
            throw new Error(
              data.error || "Gagal mengambil daftar foto dari Google Drive.",
            );
          }
          continue;
        }

        pagesFetched++;

        const pageFiles: DriveFile[] = data.files || [];
        for (const f of pageFiles) {
          if (f?.id && !seenFileIds.has(f.id)) {
            seenFileIds.add(f.id);
            collectedFiles.push(f);
          }
        }

        const pageSubfolders: Array<{ id: string }> = data.subfolders || [];
        for (const sub of pageSubfolders) {
          if (
            sub?.id &&
            !discoveredFolders.has(sub.id) &&
            discoveredFolders.size < MAX_FOLDERS
          ) {
            discoveredFolders.add(sub.id);
            queue.push({ folderId: sub.id });
          }
        }

        if (data.nextPageToken) {
          queue.unshift({
            folderId: task.folderId,
            pageToken: data.nextPageToken,
          });
        }

        setDriveFiles([...collectedFiles]);
        setDriveFilesCount(collectedFiles.length);
        setTotalFoldersFound(scannedFolderIds.size);
        setActiveFolderId(folderId);
      }

      setDriveFiles([...collectedFiles]);
      setDriveFilesCount(collectedFiles.length);
      setTotalFoldersFound(scannedFolderIds.size);
      setActiveFolderId(folderId);
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") {
        // User cancelled mid-fetch; keep already collected files
        return;
      }
      const msg =
        err instanceof Error ? err.message : "Terjadi kesalahan koneksi.";
      setDriveError(msg);
      if (collectedFiles.length === 0) {
        setDriveFilesCount(null);
        setTotalFoldersFound(1);
      }
    } finally {
      if (fetchAbortRef.current === controller) {
        fetchAbortRef.current = null;
      }
      setIsFetchingFiles(false);
    }
  };

  // 2. Add or Remove target face descriptor (supports multi-angle enrollment)
  const handleAddTargetFace = async (
    imageElement: HTMLImageElement | HTMLCanvasElement,
    previewUrl: string,
    label: string,
  ) => {
    setDetectionStatus("detecting");
    setDetectionError(null);
    setScanValidationWarning(null);

    // Yield to let React immediately render the loading UI & spinner before heavy WebGL/Wasm blocks
    await new Promise((resolve) => setTimeout(resolve, 80));

    try {
      const descriptor = await extractSingleDescriptor(imageElement);
      if (!descriptor) {
        setDetectionStatus("error");
        setDetectionError(
          "Wajah tidak terdeteksi pada foto ini. Silakan coba foto lain dengan pencahayaan jelas.",
        );
      } else {
        const newFace: TargetFaceItem = {
          id: Math.random().toString(36).substring(2, 9),
          previewUrl,
          descriptor,
          label,
        };
        setTargetFaces((prev) => [...prev, newFace]);
        setDetectionStatus("success");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Gagal memproses fitur wajah.";
      setDetectionStatus("error");
      setDetectionError(msg);
    }
  };

  const handleRemoveTargetFace = (id: string) => {
    setTargetFaces((prev) => {
      const updated = prev.filter((f) => f.id !== id);
      if (updated.length === 0) {
        setDetectionStatus("idle");
      }
      return updated;
    });
  };

  // 3. Validation before starting scan
  const handleStartScanClick = () => {
    setScanValidationWarning(null);

    if (!isModelLoaded) {
      setScanValidationWarning(
        "Model AI pengenal wajah sedang dimuat ke memori browser. Mohon tunggu beberapa saat sampai muncul status 'Model AI Siap' di pojok kanan atas.",
      );
      return;
    }

    if (driveFiles.length === 0) {
      setScanValidationWarning(
        "Daftar foto Google Drive belum diambil. Silakan tempelkan link folder Google Drive publik pada Langkah 1, lalu klik tombol 'Ambil Daftar Foto'.",
      );
      return;
    }

    if (targetFaces.length === 0) {
      setScanValidationWarning(
        "Foto wajah target belum siap. Silakan ambil selfie atau unggah foto wajah Anda pada Langkah 2.",
      );
      return;
    }

    startScan(driveFiles, targetFaces);
  };

  const isReady =
    !isScanning &&
    targetFaces.length > 0 &&
    driveFiles.length > 0 &&
    isModelLoaded;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 flex flex-col">
      <Header
        isModelLoading={isModelLoading}
        isModelLoaded={isModelLoaded}
        modelError={modelError}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Notice Info Banner */}
        <div className="p-3.5 bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50 rounded-xl flex items-start gap-3 text-xs text-indigo-900 dark:text-indigo-200">
          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            Semua pemindaian wajah diproses 100% secara lokal di browser Anda.
            Foto selfie maupun vektor wajah Anda tidak pernah dikirim atau
            disimpan di server mana pun demi privasi.
          </p>
        </div>

        {/* Two Column Setup Layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <DriveInput
            inputUrl={driveUrl}
            setInputUrl={setDriveUrl}
            onFetchFiles={handleFetchFiles}
            onCancelFetch={handleCancelFetch}
            isLoading={isFetchingFiles}
            totalFiles={driveFilesCount}
            totalFolders={totalFoldersFound}
            errorMessage={driveError}
            detectedFolderId={activeFolderId}
            disabled={isScanning}
          />

          <CameraCapture
            targetFaces={targetFaces}
            onAddFace={handleAddTargetFace}
            onRemoveFace={handleRemoveTargetFace}
            isProcessing={detectionStatus === "detecting"}
            detectionStatus={detectionStatus}
            errorMessage={detectionError}
            disabled={isScanning}
            onWarmupModel={loadModels}
          />
        </div>

        {/* Action Panel: Scan Trigger & Settings */}
        <ScanControlPanel
          driveFilesCount={driveFiles.length}
          totalFoldersFound={totalFoldersFound}
          targetFacesCount={targetFaces.length}
          detectionStatus={detectionStatus}
          isModelLoaded={isModelLoaded}
          isScanning={isScanning}
          isReady={isReady}
          scanValidationWarning={scanValidationWarning}
          similarityThreshold={similarityThreshold}
          showAdvancedSettings={showAdvancedSettings}
          onToggleAdvancedSettings={() =>
            setShowAdvancedSettings(!showAdvancedSettings)
          }
          onSetSimilarityThreshold={setSimilarityThreshold}
          onClearCache={clearCache}
          onStartScanClick={handleStartScanClick}
        />

        {/* Real-time Progress Bar */}
        <ScanningProgress
          isScanning={isScanning}
          total={driveFiles.length}
          scanned={scannedCount}
          matched={matchedPhotos.length}
          cached={cachedCount}
          onStop={stopScan}
        />

        {/* Results Gallery Section */}
        <section aria-labelledby="gallery-heading" className="space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-zinc-200 dark:border-zinc-800">
            <div>
              <h2
                id="gallery-heading"
                className="text-base font-bold text-zinc-900 dark:text-zinc-100"
              >
                Galeri Hasil Foto ({matchedPhotos.length})
              </h2>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                {isScanning
                  ? "Foto yang cocok akan muncul di sini secara real-time saat dipindai..."
                  : isScanFinished
                    ? `Selesai memindai. Ditemukan ${matchedPhotos.length} foto yang cocok dengan wajah Anda.`
                    : "Foto yang cocok dengan wajah Anda akan ditampilkan di bawah ini."}
              </p>
            </div>
          </div>

          {/* Empty State */}
          {matchedPhotos.length === 0 && !isScanning && (
            <div className="p-12 text-center bg-white dark:bg-zinc-900 rounded-xl border border-dashed border-zinc-200 dark:border-zinc-800">
              <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 text-zinc-400 dark:text-zinc-500 rounded-full flex items-center justify-center mx-auto mb-3">
                <FolderSearch className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                Belum Ada Hasil Pencarian
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-sm mx-auto mt-1">
                Masukkan link Google Drive, siapkan foto wajah target, lalu klik
                tombol Mulai Pindai untuk melihat foto yang cocok.
              </p>
            </div>
          )}

          {/* Results Grid */}
          {matchedPhotos.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {matchedPhotos.map((photo) => (
                <PhotoCard
                  key={photo.file.id}
                  photo={photo}
                  onPreview={(p) => setPreviewPhoto(p)}
                />
              ))}
            </div>
          )}

          {/* Post-scan Voluntary Support & Feedback Banner */}
          {isScanFinished &&
            !isScanning &&
            (FEEDBACK_FORM_URL || SAWERIA_URL) && (
              <div className="p-4 sm:p-5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                    {matchedPhotos.length > 0
                      ? "Berhasil menemukan fotomu?"
                      : "Foto belum ditemukan atau ada kendala?"}
                  </h3>
                  <p className="text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
                    {matchedPhotos.length > 0
                      ? "Layanan ini gratis tanpa batas dan tidak menyimpan foto Anda. Jika terbantu, Anda dapat mengirim masukan atau ikut mendukung biaya server."
                      : "Coba ubah Pengaturan Toleransi ke 0.46 atau unggah sudut wajah lain. Jika masih terkendala, kirim masukan agar kami dapat memperbaikinya."}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {FEEDBACK_FORM_URL && (
                    <a
                      href={FEEDBACK_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 px-4 py-2.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-medium text-zinc-800 dark:text-zinc-100 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kirim Masukan</span>
                    </a>
                  )}

                  {SAWERIA_URL && (
                    <a
                      href={SAWERIA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white transition-colors inline-flex items-center gap-1.5 shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
                    >
                      <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Dukung via Saweria</span>
                    </a>
                  )}
                </div>
              </div>
            )}
        </section>

        {/* SEO Static Content, Panduan, Keunggulan & FAQ */}
        <FaqAndGuideSection />
      </main>

      {/* Accessible Photo Preview Modal */}
      <PhotoPreviewModal
        photo={previewPhoto}
        onClose={() => setPreviewPhoto(null)}
      />

      <Footer />
    </div>
  );
}
