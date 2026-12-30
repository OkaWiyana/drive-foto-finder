"use client";

import React, { useRef, useState, useEffect, useCallback } from "react";
import {
  Camera,
  Upload,
  RefreshCw,
  AlertCircle,
  X,
  Plus,
  ArrowLeft,
  ScanFace,
  Loader2,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

export interface TargetFaceItem {
  id: string;
  previewUrl: string;
  descriptor: Float32Array;
  label: string;
}

interface CameraCaptureProps {
  targetFaces: TargetFaceItem[];
  onAddFace: (
    imageElement: HTMLImageElement | HTMLCanvasElement,
    previewUrl: string,
    label: string,
  ) => void;
  onRemoveFace: (id: string) => void;
  isProcessing: boolean;
  detectionStatus: "idle" | "detecting" | "success" | "error";
  errorMessage: string | null;
  disabled?: boolean;
  onWarmupModel?: () => void;
}

export function CameraCapture({
  targetFaces,
  onAddFace,
  onRemoveFace,
  isProcessing,
  detectionStatus,
  errorMessage,
  disabled = false,
  onWarmupModel,
}: CameraCaptureProps) {
  const { t } = useI18n();
  const [mode, setMode] = useState<"camera" | "upload">("upload");
  const [isAddingMore, setIsAddingMore] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [processingPreview, setProcessingPreview] = useState<string | null>(
    null,
  );
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const [isShutterFlashing, setIsShutterFlashing] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isStartingRef = useRef(false);
  const cameraRequestIdRef = useRef(0);
  const streamRef = useRef<MediaStream | null>(null);
  const isWaitingForDetectionRef = useRef(false);
  const onWarmupModelRef = useRef(onWarmupModel);
  onWarmupModelRef.current = onWarmupModel;

  const isCaptureActive = targetFaces.length === 0 || isAddingMore;
  const shouldRunCamera =
    mode === "camera" && isCaptureActive && !processingPreview && !disabled;

  const currentLabel =
    targetFaces.length === 0
      ? t.cameraCapture.labelFront
      : targetFaces.length === 1
        ? t.cameraCapture.labelSide
        : t.cameraCapture.labelOther;

  const stopCamera = useCallback(() => {
    cameraRequestIdRef.current += 1;
    isStartingRef.current = false;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setStream(null);
    setIsCameraActive(false);
    setIsCameraStarting(false);
  }, []);

  const startCamera = useCallback(async () => {
    if (isStartingRef.current && streamRef.current === null) return;
    if (streamRef.current) {
      const hasLiveTrack = streamRef.current
        .getVideoTracks()
        .some((tTrack) => tTrack.readyState === "live");
      if (hasLiveTrack) {
        if (videoRef.current && videoRef.current.srcObject !== streamRef.current) {
          videoRef.current.srcObject = streamRef.current;
          videoRef.current.play().catch(() => {});
        }
        return;
      }
      streamRef.current.getTracks().forEach((tTrack) => tTrack.stop());
      streamRef.current = null;
    }

    const requestId = ++cameraRequestIdRef.current;
    isStartingRef.current = true;
    setIsCameraStarting(true);
    setCameraError(null);

    onWarmupModelRef.current?.();

    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: "user",
        },
        audio: false,
      });

      if (cameraRequestIdRef.current !== requestId) {
        mediaStream.getTracks().forEach((track) => track.stop());
        return;
      }

      streamRef.current = mediaStream;
      setStream(mediaStream);
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (err: unknown) {
      if (cameraRequestIdRef.current !== requestId) return;
      const msg =
        err instanceof Error
          ? err.message
          : t.cameraCapture.defaultCameraError;
      setCameraError(msg);
      setIsCameraActive(false);
    } finally {
      if (cameraRequestIdRef.current === requestId) {
        isStartingRef.current = false;
        setIsCameraStarting(false);
      }
    }
  }, [t.cameraCapture.defaultCameraError]);

  useEffect(() => {
    if (!isWaitingForDetectionRef.current) return;

    if (detectionStatus === "success") {
      isWaitingForDetectionRef.current = false;
      setProcessingPreview(null);
      setIsAddingMore(false);
    } else if (detectionStatus === "error") {
      isWaitingForDetectionRef.current = false;
      setProcessingPreview(null);
    }
  }, [detectionStatus]);

  useEffect(() => {
    const video = videoRef.current;
    if (video && stream && shouldRunCamera) {
      if (video.srcObject !== stream) {
        video.srcObject = stream;
      }
      video.play().catch(() => {});
    }
  }, [stream, shouldRunCamera]);

  useEffect(() => {
    if (shouldRunCamera) {
      startCamera();
    } else {
      stopCamera();
    }
    return () => {
      stopCamera();
    };
  }, [shouldRunCamera, startCamera, stopCamera]);

  const handleCapturePhoto = () => {
    if (
      !videoRef.current ||
      isProcessing ||
      detectionStatus === "detecting" ||
      processingPreview ||
      !isCameraActive ||
      isCameraStarting
    )
      return;
    const video = videoRef.current;
    if (video.videoWidth === 0 || video.videoHeight === 0) return;

    const vw = video.videoWidth || 1280;
    const vh = video.videoHeight || 720;
    const maxDim = 1280;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const targetW = Math.round(vw * scale);
    const targetH = Math.round(vh * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.95);
    setIsShutterFlashing(true);
    setTimeout(() => setIsShutterFlashing(false), 120);

    isWaitingForDetectionRef.current = true;
    setProcessingPreview(dataUrl);
    stopCamera();
    onAddFace(canvas, dataUrl, currentLabel);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (
      !file ||
      isProcessing ||
      detectionStatus === "detecting" ||
      processingPreview
    )
      return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      if (!result) return;

      isWaitingForDetectionRef.current = true;
      setProcessingPreview(result);
      const img = new Image();
      img.onload = () => {
        onAddFace(img, result, currentLabel);
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const getLocalizedSlotLabel = (index: number) => {
    if (index === 0) return t.cameraCapture.firstSlotLabel;
    if (index === 1) return `2. ${t.cameraCapture.labelSide}`;
    return `${index + 1}. ${t.cameraCapture.labelOther}`;
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#DCDCE0] dark:border-[#2D2D32]">
        <div>
          <h2 className="text-base font-semibold text-[#141416] dark:text-[#F4F4F5] flex items-center gap-2">
            <span>{t.cameraCapture.title}</span>
            {targetFaces.length > 0 && (
              <span className="text-xs px-2 py-0.5 rounded-full bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] font-medium">
                {targetFaces.length}/3 {t.cameraCapture.anglesSuffix}
              </span>
            )}
          </h2>
          <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] mt-0.5">
            {targetFaces.length === 0
              ? t.cameraCapture.subtitleEmpty
              : t.cameraCapture.subtitleReady}
          </p>
        </div>

        {/* Mode switcher + Back button when adding more angles */}
        {isCaptureActive && (
          <div className="flex items-center gap-2">
            {isAddingMore && (
              <button
                type="button"
                onClick={() => setIsAddingMore(false)}
                disabled={
                  isProcessing ||
                  detectionStatus === "detecting" ||
                  Boolean(processingPreview)
                }
                className="min-h-11 sm:min-h-9 px-2.5 py-1.5 text-xs text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] rounded-[10px] border border-[#71717A]/55 dark:border-[#75757E]/55 hover:bg-[#ECECEE] dark:hover:bg-[#222226] transition-colors flex items-center gap-1 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.cameraCapture.backBtn}</span>
              </button>
            )}

            <div className="inline-flex p-1 bg-[#ECECEE] dark:bg-[#222226] rounded-[10px] text-xs font-medium border border-[#DCDCE0] dark:border-[#2D2D32]">
              <button
                type="button"
                disabled={
                  isProcessing ||
                  detectionStatus === "detecting" ||
                  Boolean(processingPreview) ||
                  disabled
                }
                onClick={() => setMode("upload")}
                className={`min-h-11 sm:min-h-9 px-3 py-1.5 rounded-[7px] transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] ${
                  mode === "upload"
                    ? "bg-[#FFFFFF] dark:bg-[#18181B] text-[#141416] dark:text-[#F4F4F5] border border-[#DCDCE0] dark:border-[#2D2D32]"
                    : "text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5]"
                }`}
              >
                {t.cameraCapture.uploadTab}
              </button>
              <button
                type="button"
                disabled={
                  isProcessing ||
                  detectionStatus === "detecting" ||
                  Boolean(processingPreview) ||
                  disabled
                }
                onClick={() => setMode("camera")}
                className={`min-h-11 sm:min-h-9 px-3 py-1.5 rounded-[7px] transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] ${
                  mode === "camera"
                    ? "bg-[#FFFFFF] dark:bg-[#18181B] text-[#141416] dark:text-[#F4F4F5] border border-[#DCDCE0] dark:border-[#2D2D32]"
                    : "text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5]"
                }`}
              >
                {t.cameraCapture.cameraTab}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4">
        {!isCaptureActive ? (
          <div className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {targetFaces.map((face, index) => (
                <div
                  key={face.id}
                  className="relative p-2 bg-[#ECECEE]/80 dark:bg-[#222226] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] flex flex-col items-center group"
                >
                  <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-[10px] overflow-hidden border border-[#DCDCE0] dark:border-[#2D2D32]">
                    <img
                      src={face.previewUrl}
                      alt={getLocalizedSlotLabel(index)}
                      className="w-full h-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => onRemoveFace(face.id)}
                      disabled={
                        disabled ||
                        isProcessing ||
                        detectionStatus === "detecting"
                      }
                      aria-label={t.cameraCapture.removeFaceAria}
                      className="group/rm absolute top-0 right-0 min-w-11 min-h-11 p-1 flex items-start justify-end rounded-tr-[10px] disabled:opacity-40 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7FB4D4]"
                    >
                      <span className="w-6 h-6 inline-flex items-center justify-center bg-[#141416]/85 group-hover/rm:bg-[#8F2425] text-[#F8FAFC] rounded-full transition-colors">
                        <X className="w-3 h-3" aria-hidden="true" />
                      </span>
                    </button>
                  </div>
                  <span className="mt-1.5 text-[11px] font-medium text-[#141416] dark:text-[#F4F4F5] truncate max-w-full text-center">
                    {getLocalizedSlotLabel(index)}
                  </span>
                </div>
              ))}

              {targetFaces.length < 3 && (
                <button
                  type="button"
                  onClick={() => {
                    isWaitingForDetectionRef.current = false;
                    setProcessingPreview(null);
                    setIsAddingMore(true);
                  }}
                  disabled={
                    disabled || isProcessing || detectionStatus === "detecting"
                  }
                  className="p-3 border-2 border-dashed border-[#71717A]/55 dark:border-[#75757E]/55 hover:border-[#2B5B7A] dark:hover:border-[#7FB4D4] rounded-xl flex flex-col items-center justify-center text-center transition-colors min-h-28 group hover:bg-[#EBF1F6]/50 dark:hover:bg-[#19232B]/70 disabled:opacity-45 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
                >
                  <div className="p-2 bg-[#ECECEE] dark:bg-[#222226] group-hover:bg-[#2B5B7A] dark:group-hover:bg-[#306687] group-hover:text-[#F8FAFC] text-[#52525B] dark:text-[#A6A6AE] rounded-full transition-colors mb-1.5">
                    <Plus className="w-4 h-4" aria-hidden="true" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {t.cameraCapture.addAngleTitle}
                  </span>
                  <span className="text-[10px] text-[#52525B] dark:text-[#A6A6AE]">
                    {t.cameraCapture.addAngleSub}
                  </span>
                </button>
              )}
            </div>

            <div className="p-2.5 bg-[#FBF3E6] dark:bg-[#282117] border border-[#E8CFA6] dark:border-[#443825] rounded-xl flex items-start gap-2 text-[11px] text-[#7A4812] dark:text-[#E5BE8A] leading-relaxed">
              <ScanFace className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                <strong>{t.cameraCapture.tipLabel}</strong>{" "}
                {t.cameraCapture.tipBody}
              </span>
            </div>
          </div>
        ) : (
          <div>
            {targetFaces.length > 0 && (
              <div className="mb-3 px-3 py-1.5 bg-[#EBF1F6] dark:bg-[#19232B] border border-[#C2D4E0] dark:border-[#2A3B48] rounded-[10px] text-xs font-medium text-[#21455E] dark:text-[#9EC4DC] flex items-center justify-between gap-2">
                <span>
                  {t.cameraCapture.addingBannerPrefix} {currentLabel}
                </span>
                <span className="text-[11px] opacity-80">
                  {t.cameraCapture.addingBannerHint}
                </span>
              </div>
            )}

            {processingPreview ||
            (detectionStatus === "detecting" && isCaptureActive) ? (
              <div className="flex flex-col items-center">
                <div className="relative w-full max-w-sm aspect-square bg-[#111113] rounded-xl overflow-hidden flex flex-col items-center justify-center border border-[#2D2D32]">
                  {processingPreview && (
                    <img
                      src={processingPreview}
                      alt={t.cameraCapture.previewAlt}
                      className="absolute inset-0 w-full h-full object-cover opacity-35 blur-[2px]"
                    />
                  )}
                  <div className="relative z-10 flex flex-col items-center justify-center p-6 text-center text-[#F4F4F5]">
                    <div className="p-3.5 bg-[#306687] text-[#F8FAFC] rounded-full mb-3">
                      <RefreshCw
                        className="w-6 h-6 animate-spin"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="text-sm font-semibold mb-1.5">
                      {t.cameraCapture.recognizingTitle}
                    </h3>
                    <p className="text-xs text-[#D4D4D8] max-w-xs leading-relaxed">
                      {t.cameraCapture.recognizingBody}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  disabled
                  className="mt-4 min-h-11 px-5 py-2.5 bg-[#306687]/75 text-[#F8FAFC] rounded-[10px] font-medium text-xs cursor-not-allowed flex items-center gap-2 select-none pointer-events-none"
                >
                  <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                  <span>{t.cameraCapture.processingBtn}</span>
                </button>
              </div>
            ) : mode === "camera" ? (
              <div className="flex flex-col items-center">
                {cameraError ? (
                  <div className="w-full p-4 bg-[#FAEDED] dark:bg-[#2B1A1B] border border-[#E8BEBE] dark:border-[#4B2B2D] rounded-xl text-center">
                    <AlertCircle
                      className="w-6 h-6 text-[#8F2425] dark:text-[#ECA8AA] mx-auto mb-2"
                      aria-hidden="true"
                    />
                    <p className="text-xs text-[#8F2425] dark:text-[#ECA8AA] mb-3">
                      {cameraError}
                    </p>
                    <button
                      type="button"
                      onClick={startCamera}
                      disabled={disabled}
                      className="min-h-10 px-4 py-2 text-xs font-medium bg-[#8F2425] text-[#F8FAFC] rounded-[10px] hover:opacity-90 transition-opacity disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer"
                    >
                      {t.cameraCapture.retryCameraBtn}
                    </button>
                  </div>
                ) : (
                  <div className="w-full flex flex-col items-center">
                    <div className="relative w-full max-w-sm aspect-square bg-[#111113] rounded-xl overflow-hidden flex items-center justify-center border border-[#DCDCE0] dark:border-[#2D2D32]">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        onLoadedMetadata={(e) => {
                          (e.target as HTMLVideoElement).play().catch(() => {});
                        }}
                        className="w-full h-full object-cover -scale-x-100"
                      />

                      {isCameraStarting && (
                        <div className="absolute inset-0 bg-[#111113]/90 flex flex-col items-center justify-center text-[#F4F4F5] z-20 gap-3">
                          <Loader2
                            className="w-8 h-8 animate-spin text-[#7FB4D4]"
                            aria-hidden="true"
                          />
                          <span className="text-xs font-medium">
                            {t.cameraCapture.startingCamera}
                          </span>
                        </div>
                      )}

                      {!isCameraStarting && (
                        <div className="absolute inset-8 border-2 border-dashed border-white/40 rounded-full pointer-events-none" />
                      )}

                      {isShutterFlashing && (
                        <div className="absolute inset-0 bg-white z-30 pointer-events-none animate-out fade-out duration-150" />
                      )}

                      {isProcessing && (
                        <div className="absolute inset-0 bg-[#111113]/75 flex flex-col items-center justify-center text-[#F4F4F5] z-20">
                          <div className="p-3 bg-[#306687] text-[#F8FAFC] rounded-full mb-3">
                            <RefreshCw
                              className="w-6 h-6 animate-spin"
                              aria-hidden="true"
                            />
                          </div>
                          <span className="text-xs sm:text-sm font-semibold">
                            {t.cameraCapture.recognizingTitle}
                          </span>
                          <span className="text-[11px] text-[#D4D4D8] mt-0.5">
                            {t.cameraCapture.capturingSubtitle}
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      disabled={
                        !isCameraActive ||
                        isCameraStarting ||
                        isProcessing ||
                        detectionStatus === "detecting" ||
                        disabled
                      }
                      className="mt-4 min-h-11 px-5 py-2.5 bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] text-[#F8FAFC] rounded-[10px] font-medium text-xs disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none transition-colors flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2 cursor-pointer"
                    >
                      {isCameraStarting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>{t.cameraCapture.preparingCameraBtn}</span>
                        </>
                      ) : isProcessing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>{t.cameraCapture.processingFaceBtn}</span>
                        </>
                      ) : (
                        <>
                          <Camera className="w-4 h-4" aria-hidden="true" />
                          <span>{t.cameraCapture.captureNowBtn}</span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={
                    isProcessing ||
                    detectionStatus === "detecting" ||
                    disabled
                  }
                  onChange={handleFileUpload}
                  className="hidden"
                  id="face-upload-input"
                />
                <label
                  htmlFor={
                    isProcessing ||
                    detectionStatus === "detecting" ||
                    disabled
                      ? undefined
                      : "face-upload-input"
                  }
                  className={`flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors ${
                    isProcessing ||
                    detectionStatus === "detecting" ||
                    disabled
                      ? "opacity-50 cursor-not-allowed border-[#DCDCE0] dark:border-[#2D2D32] bg-[#ECECEE]/60 dark:bg-[#222226]/50 pointer-events-none"
                      : "border-[#71717A]/55 dark:border-[#75757E]/55 hover:border-[#2B5B7A] dark:hover:border-[#7FB4D4] cursor-pointer bg-[#ECECEE]/65 dark:bg-[#222226]/65"
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <div className="p-3 bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] rounded-full mb-2">
                        <RefreshCw
                          className="w-5 h-5 animate-spin"
                          aria-hidden="true"
                        />
                      </div>
                      <span className="text-xs font-semibold text-[#1E513E] dark:text-[#93CCB5]">
                        {t.cameraCapture.recognizingTitle}
                      </span>
                    </>
                  ) : (
                    <>
                      <div className="p-3 bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DCDCE0] dark:border-[#2D2D32] text-[#141416] dark:text-[#F4F4F5] rounded-full mb-2.5">
                        <Upload className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-semibold text-[#141416] dark:text-[#F4F4F5]">
                        {t.cameraCapture.uploadChoose}
                      </span>
                      <span className="text-[11px] text-[#52525B] dark:text-[#A6A6AE] mt-1 text-center">
                        {t.cameraCapture.uploadHint}
                      </span>
                    </>
                  )}
                </label>
              </div>
            )}
          </div>
        )}

        <div className="mt-3">
          {detectionStatus === "detecting" && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#2B5B7A] dark:text-[#7FB4D4] font-medium">
              <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
              <span>{t.cameraCapture.statusDetecting}</span>
            </div>
          )}
          {detectionStatus === "error" && (
            <div className="inline-flex items-center gap-1.5 text-xs text-[#8F2425] dark:text-[#ECA8AA] font-medium">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {errorMessage || t.cameraCapture.defaultDetectError}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
