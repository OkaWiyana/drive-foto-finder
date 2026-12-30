"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { LanguageToggle } from "@/components/LanguageToggle";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useI18n } from "@/lib/i18n";

interface HeaderProps {
  isModelLoading: boolean;
  isModelLoaded: boolean;
  modelError: string | null;
}

function GithubIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="14"
      height="14"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

export function Header({
  isModelLoading,
  isModelLoaded,
  modelError,
}: HeaderProps) {
  const { t } = useI18n();

  return (
    <header className="border-b border-[#DCDCE0] dark:border-[#2D2D32] bg-[#FFFFFF]/95 dark:bg-[#18181B]/95 sticky top-0 z-30 backdrop-blur-sm">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2 sm:gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <BrandLogo className="w-9 h-9" />
          <div className="min-w-0">
            <span className="text-[13px] sm:text-base font-bold tracking-tight block text-[#141416] dark:text-[#F4F4F5] truncate">
              <span className="sm:hidden">Drive Face Finder</span>
              <span className="hidden sm:inline">Google Drive Face Finder</span>
            </span>
            <p className="text-[11px] text-[#52525B] dark:text-[#A6A6AE] hidden sm:block truncate">
              {t.header.subtitle}
            </p>
          </div>
        </div>

        {/* Right Section: System Status, Language Toggle, Theme Toggle & Developer Credit */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {isModelLoading && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#FBF3E6] dark:bg-[#282117] text-[#7A4812] dark:text-[#E5BE8A] rounded-full border border-[#E8CFA6] dark:border-[#443825] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#8A5318] dark:bg-[#E5BE8A]" />
              <span className="hidden sm:inline">
                {t.header.preparingDesktop}
              </span>
              <span className="sm:hidden">{t.header.preparingMobile}</span>
            </span>
          )}
          {isModelLoaded && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] rounded-full border border-[#B4D7C5] dark:border-[#2A3E36] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[#1E513E] dark:bg-[#93CCB5]" />
              <span className="hidden sm:inline">{t.header.readyDesktop}</span>
              <span className="sm:hidden">{t.header.readyMobile}</span>
            </span>
          )}
          {modelError && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] bg-[#FAEDED] dark:bg-[#2B1A1B] text-[#8F2425] dark:text-[#ECA8AA] rounded-full border border-[#E8BEBE] dark:border-[#4B2B2D] font-medium">
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.header.failed}</span>
            </span>
          )}

          <div className="h-4 w-px bg-[#DCDCE0] dark:bg-[#2D2D32] hidden sm:block" />

          <LanguageToggle />
          <ThemeToggle />

          <a
            href="https://github.com/OkaWiyana"
            target="_blank"
            rel="noopener noreferrer"
            title={t.header.githubTitle}
            className="hidden sm:inline-flex min-h-9 min-w-9 items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-[10px] text-xs font-medium text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] bg-[#ECECEE] dark:bg-[#222226] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32] border border-[#DCDCE0] dark:border-[#2D2D32] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
          >
            <GithubIcon />
            <span className="hidden md:inline">by Oka Wiyana</span>
          </a>
        </div>
      </div>
    </header>
  );
}
