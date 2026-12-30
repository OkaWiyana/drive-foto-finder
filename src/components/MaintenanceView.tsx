"use client";

import React from "react";
import { BrandLogo } from "@/components/BrandLogo";
import { MaintenanceRetryButton } from "@/components/MaintenanceRetryButton";
import { useI18n } from "@/lib/i18n";

export function MaintenanceView() {
  const { t } = useI18n();

  return (
    <main className="min-h-screen bg-[#F5F5F6] dark:bg-[#111113] text-[#141416] dark:text-[#F4F4F5] flex items-center justify-center px-6 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="inline-flex items-center gap-2.5">
          <BrandLogo className="w-9 h-9" />
          <span className="text-sm font-semibold tracking-tight text-[#52525B] dark:text-[#A6A6AE]">
            Google Drive Face Finder
          </span>
        </div>

        <div className="space-y-3">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#141416] dark:text-[#F4F4F5]">
            {t.maintenance.heading}
          </h1>
          <p className="text-sm sm:text-base leading-relaxed text-[#52525B] dark:text-[#A6A6AE]">
            {t.maintenance.body}
          </p>
        </div>

        <div className="pt-1">
          <MaintenanceRetryButton />
        </div>
      </div>
    </main>
  );
}
