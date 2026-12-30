"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  X,
  Download,
  ExternalLink,
  ShieldCheck,
  ScanFace,
  Check,
} from "lucide-react";
import { MatchedPhoto } from "./PhotoCard";
import {
  distanceToConfidence,
  getDirectDriveImageCandidates,
} from "@/lib/drive";
import { useI18n } from "@/lib/i18n";

interface PhotoPreviewModalProps {
  photo: MatchedPhoto | null;
  onClose: () => void;
}

export function PhotoPreviewModal({ photo, onClose }: PhotoPreviewModalProps) {
  const { t } = useI18n();
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const [showFaceBoxes, setShowFaceBoxes] = useState(true);
  const [fallbackState, setFallbackState] = useState<{
    fileId: string;
    index: number;
  }>({ fileId: "", index: 0 });

  useEffect(() => {
    if (!photo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "auto";
    };
  }, [photo, onClose]);

  if (!photo) return null;

  const { file, distance, detectedFaces = [] } = photo;
  const confidenceScore = distanceToConfidence(distance);

  const imageCandidates = getDirectDriveImageCandidates(file.id, 1600);
  const attemptIndex =
    fallbackState.fileId === file.id ? fallbackState.index : 0;
  const previewSrc =
    imageCandidates[Math.min(attemptIndex, imageCandidates.length - 1)];

  const downloadUrl =
    file.webContentLink ||
    `https://drive.google.com/uc?export=download&id=${file.id}`;
  const viewUrl =
    file.webViewLink || `https://drive.google.com/file/d/${file.id}/view`;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="preview-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#111113]/85 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative max-w-4xl w-full bg-[#FFFFFF] dark:bg-[#18181B] rounded-2xl overflow-hidden shadow-xl border border-[#DCDCE0] dark:border-[#2D2D32] flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3 border-b border-[#DCDCE0] dark:border-[#2D2D32]">
          <div className="flex items-center gap-2 min-w-0 pr-2">
            <h3
              id="preview-modal-title"
              className="text-xs sm:text-sm font-semibold text-[#141416] dark:text-[#F4F4F5] truncate"
            >
              {file.name}
            </h3>
            <span className="px-2.5 py-0.5 bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] text-[11px] font-medium rounded-full shrink-0 flex items-center gap-1 border border-[#B4D7C5] dark:border-[#2A3E36]">
              <ShieldCheck className="w-3 h-3" aria-hidden="true" />
              <span>{t.modal.matchedTag(confidenceScore)}</span>
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {detectedFaces.length > 0 && (
              <button
                type="button"
                onClick={() => setShowFaceBoxes(!showFaceBoxes)}
                aria-label={
                  showFaceBoxes ? t.modal.boxesOnAria : t.modal.boxesOffAria
                }
                className={`min-h-9 px-2.5 py-1 text-[11px] rounded-[10px] border font-medium transition-colors flex items-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] ${
                  showFaceBoxes
                    ? "bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#9EC4DC] border-[#C2D4E0] dark:border-[#2A3B48]"
                    : "bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border-[#DCDCE0] dark:border-[#2D2D32]"
                }`}
              >
                <ScanFace className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {showFaceBoxes ? t.modal.boxesOnLabel : t.modal.boxesOffLabel}
                </span>
              </button>
            )}

            <button
              ref={closeButtonRef}
              type="button"
              onClick={onClose}
              aria-label={t.modal.closeAria}
              className="min-w-9 min-h-9 p-1.5 text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] hover:bg-[#ECECEE] dark:hover:bg-[#222226] rounded-[10px] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Image Preview Container with Clean Face Bounding Boxes */}
        <div className="flex-1 bg-[#111113] flex items-center justify-center overflow-auto min-h-75 p-2 sm:p-4">
          <div className="relative inline-block max-h-[68vh] max-w-full">
            <img
              src={previewSrc}
              alt={file.name}
              referrerPolicy="no-referrer"
              onError={() => {
                if (attemptIndex < imageCandidates.length - 1) {
                  setFallbackState({ fileId: file.id, index: attemptIndex + 1 });
                }
              }}
              className="max-h-[68vh] w-auto max-w-full object-contain rounded-[10px] block"
            />

            {showFaceBoxes &&
              detectedFaces.map((face, idx) => {
                const imgW = face.box.imageWidth || 800;
                const imgH = face.box.imageHeight || 600;

                const leftPct = (face.box.x / imgW) * 100;
                const topPct = (face.box.y / imgH) * 100;
                const widthPct = (face.box.width / imgW) * 100;
                const heightPct = (face.box.height / imgH) * 100;

                return (
                  <div
                    key={idx}
                    style={{
                      left: `${leftPct}%`,
                      top: `${topPct}%`,
                      width: `${widthPct}%`,
                      height: `${heightPct}%`,
                    }}
                    className={`absolute rounded-[7px] pointer-events-none transition-all ${
                      face.isMatch
                        ? "border-2 border-[#72B59A] bg-[#72B59A]/10 z-20"
                        : "border border-white/55 bg-[#111113]/25 z-10"
                    }`}
                  >
                    <div
                      className={`absolute -top-5 left-0 px-1.5 py-0.5 text-[10px] font-semibold rounded flex items-center gap-1 leading-none whitespace-nowrap ${
                        face.isMatch
                          ? "bg-[#306687] text-[#F8FAFC]"
                          : "bg-[#18181B]/90 text-[#F4F4F5] border border-white/20"
                      }`}
                    >
                      {face.isMatch ? (
                        <>
                          <Check className="w-2.5 h-2.5 stroke-[3]" aria-hidden="true" />
                          <span>{t.modal.youLabel(face.confidence)}</span>
                        </>
                      ) : (
                        <span>{face.confidence}%</span>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-4 sm:px-5 py-3 bg-[#ECECEE]/75 dark:bg-[#222226] border-t border-[#DCDCE0] dark:border-[#2D2D32] flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs text-[#52525B] dark:text-[#A6A6AE] flex items-center gap-2.5">
            <span>
              {t.modal.scoreLabel}{" "}
              <strong className="text-[#141416] dark:text-[#F4F4F5]">
                {confidenceScore}%
              </strong>
            </span>
            {detectedFaces.length > 0 && (
              <span className="hidden sm:inline">
                {t.modal.facesSpotted(detectedFaces.length)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-10 px-3.5 py-2 text-xs font-medium text-[#141416] dark:text-[#F4F4F5] bg-[#FFFFFF] dark:bg-[#18181B] border border-[#71717A]/55 dark:border-[#75757E]/55 hover:bg-[#ECECEE] dark:hover:bg-[#2C2C32] rounded-[10px] transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.modal.openDrive}</span>
            </a>

            <a
              href={downloadUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={file.name}
              className="min-h-10 px-4 py-2 text-xs font-semibold bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] text-[#F8FAFC] rounded-[10px] transition-colors flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2"
            >
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.modal.downloadOriginal}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
