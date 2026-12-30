"use client";

import React from "react";
import {
  Loader2,
  StopCircle,
  CheckCircle2,
  Image as ImageIcon,
  Clock,
} from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface ScanningProgressProps {
  isScanning: boolean;
  total: number;
  scanned: number;
  matched: number;
  cached: number;
  etaSeconds?: number | null;
  photosPerSecond?: number | null;
  onStop: () => void;
}

export function ScanningProgress({
  isScanning,
  total,
  scanned,
  matched,
  cached,
  etaSeconds = null,
  photosPerSecond = null,
  onStop,
}: ScanningProgressProps) {
  const { t, numberLocale } = useI18n();

  if (!isScanning && scanned === 0) return null;

  const percentage =
    total > 0 ? Math.min(100, Math.round((scanned / total) * 100)) : 0;
  const isFinished = scanned >= total && total > 0;

  const formatEta = (seconds: number): string => {
    if (seconds < 60) return t.progress.etaSeconds(seconds);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return secs > 0
      ? t.progress.etaMinutesSecs(mins, secs)
      : t.progress.etaMinutes(mins);
  };

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2.5">
          {isScanning ? (
            <div className="p-2 bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#9EC4DC] rounded-[10px]">
              <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            </div>
          ) : (
            <div className="p-2 bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] rounded-[10px]">
              <ImageIcon className="w-4 h-4" aria-hidden="true" />
            </div>
          )}
          <div>
            <h3 className="text-xs font-semibold text-[#141416] dark:text-[#F4F4F5]">
              {isScanning
                ? t.progress.scanningTitle
                : isFinished
                  ? t.progress.finishedTitle
                  : t.progress.stoppedTitle}
            </h3>
            <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE]">
              {t.progress.checkingSubtitle(
                scanned.toLocaleString(numberLocale),
                total.toLocaleString(numberLocale),
                percentage,
              )}
            </p>
          </div>
        </div>

        {isScanning && (
          <button
            type="button"
            onClick={onStop}
            className="min-h-10 px-3.5 py-2 text-xs font-medium text-[#8F2425] dark:text-[#ECA8AA] hover:bg-[#FAEDED] dark:hover:bg-[#2B1A1B] rounded-[10px] border border-[#E8BEBE] dark:border-[#4B2B2D] transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F2425] dark:focus-visible:ring-[#ECA8AA]"
          >
            <StopCircle className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.progress.stopBtn}</span>
          </button>
        )}
      </div>

      {/* Progress bar */}
      <div
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={t.progress.barAria}
        className="w-full bg-[#ECECEE] dark:bg-[#222226] rounded-full h-2.5 overflow-hidden"
      >
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            isFinished
              ? "bg-[#1E513E] dark:bg-[#72B59A]"
              : "bg-[#2B5B7A] dark:bg-[#306687]"
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {/* Summary stats pills */}
      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#ECECEE] dark:bg-[#222226] text-[#141416] dark:text-[#F4F4F5] rounded-full font-medium text-[11px]">
          <ImageIcon className="w-3 h-3 text-[#52525B] dark:text-[#A6A6AE]" aria-hidden="true" />
          <span>
            {t.progress.checkedPill(
              scanned.toLocaleString(numberLocale),
              total.toLocaleString(numberLocale),
            )}
          </span>
        </span>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] rounded-full font-medium text-[11px]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1E513E] dark:bg-[#93CCB5]" />
          <span>{t.progress.matchedPill(matched)}</span>
        </span>

        {cached > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#9EC4DC] rounded-full font-medium text-[11px]">
            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
            <span>{t.progress.cachedPill(cached)}</span>
          </span>
        )}

        {isScanning && etaSeconds !== null && etaSeconds > 0 && (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] rounded-full font-medium text-[11px]">
            <Clock className="w-3 h-3" aria-hidden="true" />
            <span>
              {formatEta(etaSeconds)}
              {photosPerSecond ? t.progress.speedSuffix(photosPerSecond) : ""}
            </span>
          </span>
        )}
      </div>
    </div>
  );
}
