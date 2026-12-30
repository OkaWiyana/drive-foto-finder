"use client";

import React, { useState } from "react";
import { Download, Eye } from "lucide-react";
import {
  DriveFile,
  distanceToConfidence,
  getDirectDriveImageCandidates,
} from "@/lib/drive";
import { useI18n } from "@/lib/i18n";

export interface DetectedFaceBox {
  box: {
    x: number;
    y: number;
    width: number;
    height: number;
    imageWidth: number;
    imageHeight: number;
  };
  distance: number;
  confidence: number;
  isMatch: boolean;
}

export interface MatchedPhoto {
  file: DriveFile;
  distance: number;
  detectedFaces?: DetectedFaceBox[];
}

interface PhotoCardProps {
  photo: MatchedPhoto;
  onPreview: (photo: MatchedPhoto) => void;
}

export function PhotoCard({ photo, onPreview }: PhotoCardProps) {
  const { t } = useI18n();
  const { file, distance } = photo;
  const confidenceScore = distanceToConfidence(distance);

  const imageCandidates = getDirectDriveImageCandidates(file.id, 800);
  const [fallbackState, setFallbackState] = useState<{
    fileId: string;
    index: number;
  }>({ fileId: file.id, index: 0 });
  const attemptIndex =
    fallbackState.fileId === file.id ? fallbackState.index : 0;
  const displayImageUrl =
    imageCandidates[Math.min(attemptIndex, imageCandidates.length - 1)];

  const downloadUrl =
    file.webContentLink ||
    `https://drive.google.com/uc?export=download&id=${file.id}`;

  return (
    <div className="group relative bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] hover:border-[#71717A] dark:hover:border-[#75757E] overflow-hidden transition-colors flex flex-col">
      {/* Image Thumbnail Container */}
      <button
        type="button"
        onClick={() => onPreview(photo)}
        aria-label={t.photoCard.previewAriaMatch(file.name, confidenceScore)}
        className="relative aspect-square w-full bg-[#ECECEE] dark:bg-[#222226] cursor-pointer overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
      >
        <img
          src={displayImageUrl}
          alt={file.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => {
            if (attemptIndex < imageCandidates.length - 1) {
              setFallbackState({ fileId: file.id, index: attemptIndex + 1 });
            }
          }}
          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
        />

        {/* Confidence Badge */}
        <div className="absolute top-2.5 left-2.5 px-2 py-1 bg-[#18181B]/90 text-[#F4F4F5] text-[11px] font-semibold rounded-[7px] flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-[#72B59A]" />
          <span>{t.photoCard.matchBadge(confidenceScore)}</span>
        </div>

        {/* Hover Overlay Label */}
        <div className="absolute inset-0 bg-[#111113]/35 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="px-3 py-1.5 bg-[#FFFFFF] dark:bg-[#18181B] text-[#141416] dark:text-[#F4F4F5] border border-[#DCDCE0] dark:border-[#2D2D32] text-xs font-medium rounded-[10px] flex items-center gap-1.5">
            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.photoCard.viewPhoto}</span>
          </span>
        </div>
      </button>

      {/* Card Info and Actions */}
      <div className="p-2.5 flex items-center justify-between gap-2 border-t border-[#DCDCE0] dark:border-[#2D2D32]">
        <p
          title={file.name}
          className="text-xs font-medium text-[#141416] dark:text-[#F4F4F5] truncate flex-1 pl-1"
        >
          {file.name}
        </p>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onPreview(photo)}
            aria-label={t.photoCard.viewAria(file.name)}
            className="min-w-9 min-h-9 p-2 text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] hover:bg-[#ECECEE] dark:hover:bg-[#222226] rounded-[10px] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
          </button>

          <a
            href={downloadUrl}
            target="_blank"
            rel="noopener noreferrer"
            download={file.name}
            aria-label={t.photoCard.downloadAria(file.name)}
            className="min-w-9 min-h-9 p-2 text-[#2B5B7A] dark:text-[#7FB4D4] hover:bg-[#EBF1F6] dark:hover:bg-[#19232B] rounded-[10px] transition-colors flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  );
}
