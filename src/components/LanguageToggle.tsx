"use client";

import React from "react";
import { Languages } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function LanguageToggle() {
  const { locale, t, toggleLocale } = useI18n();

  const label =
    locale === "id" ? t.langToggle.switchToEn : t.langToggle.switchToId;

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label={label}
      title={label}
      className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 px-2.5 py-1.5 rounded-[10px] text-xs font-semibold text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] bg-[#ECECEE] dark:bg-[#222226] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32] border border-[#DCDCE0] dark:border-[#2D2D32] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
    >
      <Languages className="w-3.5 h-3.5 hidden md:inline" aria-hidden="true" />
      <span>{t.localeCode}</span>
    </button>
  );
}
