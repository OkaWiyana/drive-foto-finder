"use client";

import React from "react";
import { SAWERIA_URL, FEEDBACK_FORM_URL } from "@/lib/links";
import { useI18n } from "@/lib/i18n";

export function Footer() {
  const { t } = useI18n();

  return (
    <footer className="mt-auto border-t border-[#DCDCE0] dark:border-[#2D2D32] bg-[#FFFFFF] dark:bg-[#18181B] py-4 sm:py-5">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#52525B] dark:text-[#A6A6AE]">
        <p className="flex items-center gap-1 flex-wrap justify-center sm:justify-start">
          <span>© 2026 Drive Face Finder</span>
          <span aria-hidden="true">|</span>
          <span>{t.footer.builtBy}</span>
          <a
            href="https://github.com/OkaWiyana"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-11 sm:min-h-8 px-1 font-medium text-[#141416] dark:text-[#F4F4F5] hover:text-[#2B5B7A] dark:hover:text-[#7FB4D4] underline underline-offset-2 transition-colors inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] rounded"
          >
            <span>Oka Wiyana</span>
          </a>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          {FEEDBACK_FORM_URL && (
            <a
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-11 sm:min-h-8 px-1.5 inline-flex items-center font-medium text-[#141416] dark:text-[#F4F4F5] hover:text-[#2B5B7A] dark:hover:text-[#7FB4D4] underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] rounded"
            >
              {t.footer.feedback}
            </a>
          )}
          {FEEDBACK_FORM_URL && SAWERIA_URL && (
            <span aria-hidden="true" className="text-[#DCDCE0] dark:text-[#2D2D32]">
              •
            </span>
          )}
          {SAWERIA_URL && (
            <a
              href={SAWERIA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-11 sm:min-h-8 px-1.5 inline-flex items-center font-semibold text-[#2B5B7A] dark:text-[#7FB4D4] hover:text-[#214861] dark:hover:text-[#9EC4DC] underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] rounded"
            >
              {t.footer.saweria}
            </a>
          )}
          {(FEEDBACK_FORM_URL || SAWERIA_URL) && (
            <span
              aria-hidden="true"
              className="hidden md:inline text-[#DCDCE0] dark:text-[#2D2D32]"
            >
              •
            </span>
          )}
          <span className="hidden md:inline text-[#52525B] dark:text-[#A6A6AE]">
            {t.footer.tagline}
          </span>
        </div>
      </div>
    </footer>
  );
}
