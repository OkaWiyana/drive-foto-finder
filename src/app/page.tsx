"use client";

import React, { useRef, useState } from "react";
import { FolderSearch, Info, Coffee, MessageSquare } from "lucide-react";
import { DriveFile, extractFolderId } from "@/lib/drive";
import { SAWERIA_URL, FEEDBACK_FORM_URL } from "@/lib/links";
import { useI18n, type DriveErrorCode } from "@/lib/i18n";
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
  const { t } = useI18n();

  // Drive State
  const [driveUrl, setDriveUrl] = useState("");
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [driveFilesCount, setDriveFilesCount] = useState<number | null>(null);
  const [isFetchingFiles, setIsFetchingFiles] = useState(false);
  const [driveErrorCode, setDriveErrorCode] = useState<DriveErrorCode | null>(
    null,
  );
  const [driveErrorRaw, setDriveErrorRaw] = useState<string | null>(null);
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [totalFoldersFound, setTotalFoldersFound] = useState<number>(1);

  // Face matching hook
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
  const [detectionErrorKind, setDetectionErrorKind] = useState<
    "noFace" | "failed" | null
  >(null);
  const [detectionErrorRaw, setDetectionErrorRaw] = useState<string | null>(
    null,
  );

  // Scanner Hook
  const {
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
  } = usePhotoScanner({
    extractAllFaces,
    calculateDistance,
    confirmClearText: t.page.confirmClearCache,
    clearedAlertText: t.page.cacheClearedAlert,
  });

  // UI Control State
  const [showAdvancedSettings, setShowAdvancedSettings] = useState(false);
  const [scanValidationKind, setScanValidationKind] = useState<
    "system" | "drive" | "face" | null
  >(null);
  const [previewPhoto, setPreviewPhoto] = useState<MatchedPhoto | null>(null);

  const fetchAbortRef = useRef<AbortController | null>(null);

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
      setDriveErrorCode("INVALID_FOLDER_FORMAT");
      setDriveErrorRaw(null);
      return;
    }

    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
    }
    const controller = new AbortController();
    fetchAbortRef.current = controller;

    setIsFetchingFiles(true);
    setDriveErrorCode(null);
    setDriveErrorRaw(null);
    setDriveFiles([]);
    setDriveFilesCount(null);
    setTotalFoldersFound(1);
    resetScan();
    setScanValidationKind(null);

    const MAX_FOLDERS = 100;
    const MAX_PAGES = 100;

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
          if (task.folderId === folderId && !task.pageToken) {
            const code = data.errorCode as DriveErrorCode | undefined;
            if (code) {
              setDriveErrorCode(code);
              setDriveErrorRaw(null);
              return;
            }
            throw new Error(data.error || t.driveInput.errors.DRIVE_READ_FAILED);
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
        return;
      }
      if (err instanceof Error && err.message) {
        setDriveErrorCode(null);
        setDriveErrorRaw(err.message);
      } else {
        setDriveErrorCode("CONNECTION_ERROR");
        setDriveErrorRaw(null);
      }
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

  const handleAddTargetFace = async (
    imageElement: HTMLImageElement | HTMLCanvasElement,
    previewUrl: string,
    label: string,
  ) => {
    setDetectionStatus("detecting");
    setDetectionErrorKind(null);
    setDetectionErrorRaw(null);
    setScanValidationKind(null);

    await new Promise((resolve) => setTimeout(resolve, 60));

    try {
      const descriptor = await extractSingleDescriptor(imageElement);
      if (!descriptor) {
        setDetectionStatus("error");
        setDetectionErrorKind("noFace");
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
      setDetectionStatus("error");
      if (err instanceof Error && err.message) {
        setDetectionErrorRaw(err.message);
      } else {
        setDetectionErrorKind("failed");
      }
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

  const handleStartScanClick = () => {
    setScanValidationKind(null);

    if (!isModelLoaded) {
      setScanValidationKind("system");
      return;
    }

    if (driveFiles.length === 0) {
      setScanValidationKind("drive");
      return;
    }

    if (targetFaces.length === 0) {
      setScanValidationKind("face");
      return;
    }

    startScan(driveFiles, targetFaces);
  };

  const isReady =
    !isScanning &&
    targetFaces.length > 0 &&
    driveFiles.length > 0 &&
    isModelLoaded;

  const localizedDriveError = driveErrorCode
    ? t.driveInput.errors[driveErrorCode]
    : driveErrorRaw;

  const localizedDetectionError =
    detectionErrorKind === "noFace"
      ? t.page.detectNoFace
      : detectionErrorKind === "failed"
        ? t.page.detectFailed
        : detectionErrorRaw;

  const localizedValidationWarning =
    scanValidationKind === "system"
      ? t.page.warnSystemWait
      : scanValidationKind === "drive"
        ? t.page.warnNeedDrive
        : scanValidationKind === "face"
          ? t.page.warnNeedFace
          : null;

  return (
    <div className="min-h-screen bg-[#F5F5F6] dark:bg-[#111113] text-[#141416] dark:text-[#F4F4F5] flex flex-col">
      <Header
        isModelLoading={isModelLoading}
        isModelLoaded={isModelLoaded}
        modelError={modelError}
      />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        {/* Privacy Notice Banner */}
        <div className="p-3.5 bg-[#EBF1F6] dark:bg-[#19232B] border border-[#C2D4E0] dark:border-[#2A3B48] rounded-xl flex items-start gap-3 text-xs text-[#21455E] dark:text-[#9EC4DC]">
          <Info className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">{t.privacyBanner}</p>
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
            errorMessage={localizedDriveError}
            detectedFolderId={activeFolderId}
            disabled={isScanning}
          />

          <CameraCapture
            targetFaces={targetFaces}
            onAddFace={handleAddTargetFace}
            onRemoveFace={handleRemoveTargetFace}
            isProcessing={detectionStatus === "detecting"}
            detectionStatus={detectionStatus}
            errorMessage={localizedDetectionError}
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
          scanValidationWarning={localizedValidationWarning}
          similarityThreshold={similarityThreshold}
          scanMode={scanMode}
          showAdvancedSettings={showAdvancedSettings}
          onToggleAdvancedSettings={() =>
            setShowAdvancedSettings(!showAdvancedSettings)
          }
          onSetSimilarityThreshold={setSimilarityThreshold}
          onSetScanMode={setScanMode}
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
          etaSeconds={etaSeconds}
          photosPerSecond={photosPerSecond}
          onStop={stopScan}
        />

        {/* Results Gallery Section */}
        <section aria-labelledby="gallery-heading" className="space-y-4">
          <div className="flex items-center justify-between pb-2.5 border-b border-[#DCDCE0] dark:border-[#2D2D32]">
            <div>
              <h2
                id="gallery-heading"
                className="text-base font-bold text-[#141416] dark:text-[#F4F4F5]"
              >
                {t.page.resultsTitle(matchedPhotos.length)}
              </h2>
              <p className="text-xs text-[#52525B] dark:text-[#A6A6AE]">
                {isScanning
                  ? t.page.resultsScanningSub
                  : isScanFinished
                    ? t.page.resultsFinishedSub(matchedPhotos.length)
                    : t.page.resultsIdleSub}
              </p>
            </div>
          </div>

          {/* Empty State */}
          {matchedPhotos.length === 0 && !isScanning && (
            <div className="p-10 sm:p-12 text-center bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-dashed border-[#DCDCE0] dark:border-[#2D2D32]">
              <div className="w-12 h-12 bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] rounded-full flex items-center justify-center mx-auto mb-3">
                <FolderSearch className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                {t.page.emptyTitle}
              </h3>
              <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] max-w-sm mx-auto mt-1 leading-relaxed">
                {t.page.emptyBody}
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
              <div className="p-4 sm:p-5 bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DCDCE0] dark:border-[#2D2D32] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {matchedPhotos.length > 0
                      ? t.page.postFoundTitle
                      : t.page.postMissingTitle}
                  </h3>
                  <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                    {matchedPhotos.length > 0
                      ? t.page.postFoundBody
                      : t.page.postMissingBody}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  {FEEDBACK_FORM_URL && (
                    <a
                      href={FEEDBACK_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 px-4 py-2.5 rounded-[10px] border border-[#71717A]/55 dark:border-[#75757E]/55 bg-[#FFFFFF] dark:bg-[#18181B] text-xs font-medium text-[#141416] dark:text-[#F4F4F5] hover:bg-[#ECECEE] dark:hover:bg-[#222226] transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2"
                    >
                      <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.page.sendFeedback}</span>
                    </a>
                  )}

                  {SAWERIA_URL && (
                    <a
                      href={SAWERIA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-11 px-4 py-2.5 rounded-[10px] bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] text-xs font-semibold text-[#F8FAFC] transition-colors inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2"
                    >
                      <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.page.supportSaweria}</span>
                    </a>
                  )}
                </div>
              </div>
            )}
        </section>

        {/* Guide & FAQ */}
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
