"use client";

import React from "react";
import {
  CheckCircle2,
  Clock,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  Trash2,
  Play,
  Loader2,
  Focus,
} from "lucide-react";
import type { ScanQualityMode } from "@/lib/faceEngine";
import { useI18n } from "@/lib/i18n";

interface ScanControlPanelProps {
  driveFilesCount: number;
  totalFoldersFound: number;
  targetFacesCount: number;
  detectionStatus: "idle" | "detecting" | "success" | "error";
  isModelLoaded: boolean;
  isScanning: boolean;
  isReady: boolean;
  scanValidationWarning: string | null;
  similarityThreshold: number;
  scanMode: ScanQualityMode;
  showAdvancedSettings: boolean;
  onToggleAdvancedSettings: () => void;
  onSetSimilarityThreshold: (val: number) => void;
  onSetScanMode: (mode: ScanQualityMode) => void;
  onClearCache: () => void;
  onStartScanClick: () => void;
}

export function ScanControlPanel({
  driveFilesCount,
  totalFoldersFound,
  targetFacesCount,
  detectionStatus,
  isModelLoaded,
  isScanning,
  isReady,
  scanValidationWarning,
  similarityThreshold,
  scanMode,
  showAdvancedSettings,
  onToggleAdvancedSettings,
  onSetSimilarityThreshold,
  onSetScanMode,
  onClearCache,
  onStartScanClick,
}: ScanControlPanelProps) {
  const { t, numberLocale } = useI18n();

  const toleranceLabel =
    similarityThreshold <= 0.57
      ? t.controls.toleranceStrict
      : similarityThreshold <= 0.67
        ? t.controls.toleranceBalanced
        : t.controls.toleranceRelaxed;

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] p-5 space-y-4">
      {/* Readiness Checklist */}
      <div className="flex flex-wrap items-center gap-2.5 text-xs border-b border-[#DCDCE0] dark:border-[#2D2D32] pb-3.5">
        <span className="font-medium text-[#52525B] dark:text-[#A6A6AE]">
          {t.controls.setupLabel}
        </span>

        {/* Checklist 1: Folder Drive */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            driveFilesCount > 0
              ? "bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] border-[#B4D7C5] dark:border-[#2A3E36]"
              : "bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border-[#DCDCE0] dark:border-[#2D2D32]"
          }`}
        >
          {driveFilesCount > 0 ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {driveFilesCount > 0
              ? t.controls.driveReady(
                  driveFilesCount.toLocaleString(numberLocale),
                  totalFoldersFound,
                )
              : t.controls.drivePending}
          </span>
        </span>

        {/* Checklist 2: Face Target */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            targetFacesCount > 0
              ? "bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] border-[#B4D7C5] dark:border-[#2A3E36]"
              : "bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border-[#DCDCE0] dark:border-[#2D2D32]"
          }`}
        >
          {detectionStatus === "detecting" ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
          ) : targetFacesCount > 0 ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {detectionStatus === "detecting"
              ? t.controls.faceDetecting
              : targetFacesCount > 0
                ? t.controls.faceReady(targetFacesCount)
                : t.controls.facePending}
          </span>
        </span>

        {/* Checklist 3: System Status */}
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
            isModelLoaded
              ? "bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] border-[#B4D7C5] dark:border-[#2A3E36]"
              : "bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border-[#DCDCE0] dark:border-[#2D2D32]"
          }`}
        >
          {isModelLoaded ? (
            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
          )}
          <span>
            {isModelLoaded ? t.controls.systemReady : t.controls.systemPreparing}
          </span>
        </span>

        {/* Active Scan Mode Pill */}
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#9EC4DC] border border-[#C2D4E0] dark:border-[#2A3B48]">
          <Focus className="w-3 h-3" aria-hidden="true" />
          <span>
            {scanMode === "balanced"
              ? t.controls.modeFastPill
              : t.controls.modeHighPill}
          </span>
        </span>
      </div>

      {/* Validation Warning Alert */}
      {scanValidationWarning && (
        <div className="p-3 bg-[#FBF3E6] dark:bg-[#282117] border border-[#E8CFA6] dark:border-[#443825] rounded-xl flex items-start gap-2 text-xs text-[#7A4812] dark:text-[#E5BE8A]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{scanValidationWarning}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleAdvancedSettings}
            disabled={isScanning}
            className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#141416] dark:text-[#F4F4F5] rounded-[10px] border border-[#71717A]/55 dark:border-[#75757E]/55 bg-[#FFFFFF] dark:bg-[#18181B] hover:bg-[#ECECEE] dark:hover:bg-[#222226] transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.controls.settingsBtn}</span>
          </button>

          <button
            type="button"
            onClick={onClearCache}
            disabled={isScanning}
            title={t.controls.clearCacheTitle}
            className="min-h-11 inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#52525B] dark:text-[#A6A6AE] hover:text-[#8F2425] dark:hover:text-[#ECA8AA] rounded-[10px] hover:bg-[#ECECEE] dark:hover:bg-[#222226] transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.controls.clearCacheBtn}</span>
          </button>
        </div>

        {/* Main Trigger Button */}
        <button
          type="button"
          onClick={onStartScanClick}
          disabled={isScanning || detectionStatus === "detecting" || !isReady}
          className={`min-h-11 w-full sm:w-auto px-6 py-2.5 text-[#F8FAFC] text-xs sm:text-sm font-semibold rounded-[10px] transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2 ${
            isScanning || detectionStatus === "detecting"
              ? "bg-[#52525B] opacity-65 cursor-not-allowed pointer-events-none"
              : isReady
                ? "bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] cursor-pointer"
                : "bg-[#52525B] opacity-55 cursor-not-allowed pointer-events-none"
          }`}
        >
          {detectionStatus === "detecting" ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t.controls.processingFacesBtn}</span>
            </>
          ) : isScanning ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
              <span>{t.controls.scanningBtn}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
              <span>
                {isReady
                  ? t.controls.startWithCount(
                      driveFilesCount.toLocaleString(numberLocale),
                    )
                  : t.controls.startDefault}
              </span>
            </>
          )}
        </button>
      </div>

      {/* Search Settings Panel */}
      {showAdvancedSettings && (
        <div className="mt-4 pt-4 border-t border-[#DCDCE0] dark:border-[#2D2D32] space-y-5">
          {/* Scan Mode Selector */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-1 text-xs mb-2">
              <span className="font-semibold text-[#141416] dark:text-[#F4F4F5]">
                {t.controls.speedTitle}
              </span>
              <span className="text-[11px] text-[#52525B] dark:text-[#A6A6AE]">
                {t.controls.speedSub}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                disabled={isScanning}
                onClick={() => onSetScanMode("balanced")}
                className={`min-h-11 p-3 rounded-[10px] border text-left transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                  scanMode === "balanced"
                    ? "bg-[#EBF1F6] dark:bg-[#19232B] border-[#2B5B7A] dark:border-[#7FB4D4] text-[#141416] dark:text-[#F4F4F5]"
                    : "bg-[#ECECEE]/70 dark:bg-[#222226] border-[#DCDCE0] dark:border-[#2D2D32] text-[#141416] dark:text-[#F4F4F5] hover:bg-[#ECECEE] dark:hover:bg-[#2B2B31]"
                }`}
              >
                <div className="text-xs font-semibold">
                  {t.controls.modeFastTitle}
                </div>
                <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE] mt-0.5">
                  {t.controls.modeFastDesc}
                </p>
              </button>

              <button
                type="button"
                disabled={isScanning}
                onClick={() => onSetScanMode("high")}
                className={`min-h-11 p-3 rounded-[10px] border text-left transition-colors disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer ${
                  scanMode === "high"
                    ? "bg-[#EBF1F6] dark:bg-[#19232B] border-[#2B5B7A] dark:border-[#7FB4D4] text-[#141416] dark:text-[#F4F4F5]"
                    : "bg-[#ECECEE]/70 dark:bg-[#222226] border-[#DCDCE0] dark:border-[#2D2D32] text-[#141416] dark:text-[#F4F4F5] hover:bg-[#ECECEE] dark:hover:bg-[#2B2B31]"
                }`}
              >
                <div className="text-xs font-semibold">
                  {t.controls.modeHighTitle}
                </div>
                <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE] mt-0.5">
                  {t.controls.modeHighDesc}
                </p>
              </button>
            </div>
          </div>

          {/* Similarity Level Presets */}
          <div>
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="font-semibold text-[#141416] dark:text-[#F4F4F5]">
                {t.controls.similarityTitle}
              </span>
              <span className="text-[11px] font-medium text-[#52525B] dark:text-[#A6A6AE]">
                {t.controls.activeChoiceLabel}{" "}
                <strong className="text-[#141416] dark:text-[#F4F4F5]">
                  {toleranceLabel}
                </strong>
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                disabled={isScanning}
                onClick={() => onSetSimilarityThreshold(0.54)}
                className={`min-h-11 px-3 py-1.5 text-xs rounded-[10px] border font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer ${
                  similarityThreshold === 0.54
                    ? "bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] border-[#2B5B7A] dark:border-[#306687]"
                    : "bg-[#ECECEE] dark:bg-[#222226] text-[#141416] dark:text-[#F4F4F5] border-[#DCDCE0] dark:border-[#2D2D32] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32]"
                }`}
              >
                {t.controls.presetStrict}
              </button>
              <button
                type="button"
                disabled={isScanning}
                onClick={() => onSetSimilarityThreshold(0.64)}
                className={`min-h-11 px-3 py-1.5 text-xs rounded-[10px] border font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer ${
                  similarityThreshold === 0.64
                    ? "bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] border-[#2B5B7A] dark:border-[#306687]"
                    : "bg-[#ECECEE] dark:bg-[#222226] text-[#141416] dark:text-[#F4F4F5] border-[#DCDCE0] dark:border-[#2D2D32] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32]"
                }`}
              >
                {t.controls.presetBalanced}
              </button>
              <button
                type="button"
                disabled={isScanning}
                onClick={() => onSetSimilarityThreshold(0.72)}
                className={`min-h-11 px-3 py-1.5 text-xs rounded-[10px] border font-medium transition-colors disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer ${
                  similarityThreshold === 0.72
                    ? "bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] border-[#2B5B7A] dark:border-[#306687]"
                    : "bg-[#ECECEE] dark:bg-[#222226] text-[#141416] dark:text-[#F4F4F5] border-[#DCDCE0] dark:border-[#2D2D32] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32]"
                }`}
              >
                {t.controls.presetRelaxed}
              </button>
            </div>

            <div className="space-y-1.5">
              <input
                type="range"
                aria-label={t.controls.sliderAria}
                min="0.46"
                max="0.78"
                step="0.01"
                disabled={isScanning}
                value={similarityThreshold}
                onChange={(e) =>
                  onSetSimilarityThreshold(parseFloat(e.target.value))
                }
                className="w-full h-2 bg-[#ECECEE] dark:bg-[#222226] rounded-lg appearance-none cursor-pointer accent-[#2B5B7A] dark:accent-[#7FB4D4] disabled:opacity-45 disabled:cursor-not-allowed"
              />
              <div className="flex items-center justify-between text-[11px] text-[#52525B] dark:text-[#A6A6AE]">
                <span>{t.controls.sliderMin}</span>
                <span>{t.controls.sliderMax}</span>
              </div>
            </div>
            <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE] mt-2 leading-relaxed">
              {t.controls.similarityHelpPre}{" "}
              <strong>{t.controls.toleranceStrict}</strong>{" "}
              {t.controls.similarityHelpMid1}{" "}
              <strong>{t.controls.toleranceRelaxed}</strong>{" "}
              {t.controls.similarityHelpEnd}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
