"use client";

import React, { useState } from "react";
import {
  Folder,
  Search,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from "lucide-react";
import { extractFolderId } from "@/lib/drive";
import { FEEDBACK_FORM_URL } from "@/lib/links";
import { useI18n } from "@/lib/i18n";

interface DriveInputProps {
  inputUrl: string;
  setInputUrl: (val: string) => void;
  onFetchFiles: () => void;
  onCancelFetch?: () => void;
  isLoading: boolean;
  totalFiles: number | null;
  totalFolders?: number;
  errorMessage: string | null;
  detectedFolderId: string | null;
  disabled?: boolean;
}

export function DriveInput({
  inputUrl,
  setInputUrl,
  onFetchFiles,
  onCancelFetch,
  isLoading,
  totalFiles,
  totalFolders = 1,
  errorMessage,
  disabled = false,
}: DriveInputProps) {
  const { t, numberLocale } = useI18n();
  const [localErrorKind, setLocalErrorKind] = useState<
    "empty" | "invalid" | null
  >(null);

  const handleProcessSubmit = () => {
    setLocalErrorKind(null);
    if (!inputUrl.trim()) {
      setLocalErrorKind("empty");
      return;
    }

    const folderId = extractFolderId(inputUrl);
    if (!folderId) {
      setLocalErrorKind("invalid");
      return;
    }

    onFetchFiles();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoading) {
      handleProcessSubmit();
    }
  };

  const currentExtractedId = extractFolderId(inputUrl);
  const localError =
    localErrorKind === "empty"
      ? t.driveInput.emptyError
      : localErrorKind === "invalid"
        ? t.driveInput.invalidError
        : null;
  const activeError = errorMessage || localError;

  return (
    <div className="bg-[#FFFFFF] dark:bg-[#18181B] rounded-xl border border-[#DCDCE0] dark:border-[#2D2D32] p-5">
      <div className="pb-4 border-b border-[#DCDCE0] dark:border-[#2D2D32]">
        <h2 className="text-base font-semibold text-[#141416] dark:text-[#F4F4F5] flex items-center gap-2">
          <Folder
            className="w-4 h-4 text-[#2B5B7A] dark:text-[#7FB4D4]"
            aria-hidden="true"
          />
          <span>{t.driveInput.title}</span>
        </h2>
        <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] mt-0.5 leading-relaxed">
          {t.driveInput.subtitle}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <input
              id="drive-folder-url"
              aria-label={t.driveInput.ariaLabel}
              type="text"
              value={inputUrl}
              onChange={(e) => {
                setInputUrl(e.target.value);
                if (localErrorKind) setLocalErrorKind(null);
              }}
              placeholder="https://drive.google.com/drive/folders/..."
              disabled={isLoading || disabled}
              className="scroll-mt-36 w-full min-h-11 px-3.5 py-2.5 text-xs bg-[#ECECEE] dark:bg-[#222226] border border-[#71717A]/55 dark:border-[#75757E]/55 rounded-[10px] text-[#141416] dark:text-[#F4F4F5] placeholder-[#52525B] dark:placeholder-[#A6A6AE] focus:outline-none focus:ring-2 focus:ring-[#2B5B7A] dark:focus:ring-[#7FB4D4] focus:border-transparent transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || disabled}
            className="min-h-11 px-4 py-2.5 bg-[#141416] dark:bg-[#F4F4F5] text-[#F8FAFC] dark:text-[#111113] text-xs font-medium rounded-[10px] hover:bg-[#2B2B30] dark:hover:bg-[#E4E4E7] disabled:opacity-45 disabled:cursor-not-allowed disabled:pointer-events-none transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFFFF] dark:focus-visible:ring-offset-[#18181B] min-w-36 cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>{t.driveInput.loadingBtn}</span>
              </>
            ) : (
              <>
                <Search className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.driveInput.submitBtn}</span>
              </>
            )}
          </button>
        </div>

        {/* Dynamic status feedback */}
        <div className="mt-2.5 min-h-5.5">
          {isLoading && (
            <div className="flex items-center justify-between gap-2 text-xs text-[#2B5B7A] dark:text-[#7FB4D4]">
              <div className="flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" aria-hidden="true" />
                <span>
                  {totalFiles && totalFiles > 0
                    ? t.driveInput.readingProgress(
                        totalFiles.toLocaleString(numberLocale),
                        totalFolders,
                      )
                    : t.driveInput.openingInitial}
                </span>
              </div>
              {onCancelFetch && (
                <button
                  type="button"
                  onClick={onCancelFetch}
                  className="text-[11px] font-semibold text-[#8F2425] dark:text-[#ECA8AA] hover:underline shrink-0 cursor-pointer"
                >
                  {t.driveInput.stopBtn}
                </button>
              )}
            </div>
          )}

          {!isLoading &&
            currentExtractedId &&
            !activeError &&
            totalFiles === null && (
              <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE]">
                {t.driveInput.folderDetectedPrefix}{" "}
                <span className="font-mono text-[#141416] dark:text-[#F4F4F5]">
                  {currentExtractedId}
                </span>
                {t.driveInput.folderDetectedSuffix}
              </p>
            )}

          {!isLoading && activeError && (
            <div className="flex items-start gap-1.5 text-xs text-[#8F2425] dark:text-[#ECA8AA]">
              <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                {activeError}
                {FEEDBACK_FORM_URL && (
                  <>
                    {" "}
                    <a
                      href={FEEDBACK_FORM_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="underline underline-offset-2 font-medium hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#8F2425] dark:focus-visible:ring-[#ECA8AA] rounded"
                    >
                      {t.driveInput.reportIssue}
                    </a>
                  </>
                )}
              </span>
            </div>
          )}

          {!isLoading && totalFiles !== null && !activeError && (
            <div className="flex items-center gap-1.5 text-xs text-[#1E513E] dark:text-[#93CCB5] font-medium">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>
                {totalFiles > 0
                  ? t.driveInput.readySummary(
                      totalFiles.toLocaleString(numberLocale),
                      totalFolders,
                    )
                  : t.driveInput.emptyFolder}
              </span>
            </div>
          )}
        </div>
      </form>
    </div>
  );
}
