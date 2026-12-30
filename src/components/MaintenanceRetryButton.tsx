"use client";

import React, { useState } from "react";
import { RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function MaintenanceRetryButton() {
  const { t } = useI18n();
  const [isChecking, setIsChecking] = useState(false);

  const handleCheckStatus = () => {
    setIsChecking(true);
    window.location.assign("/");
  };

  return (
    <button
      type="button"
      onClick={handleCheckStatus}
      disabled={isChecking}
      className="min-h-11 w-full sm:w-auto px-5 py-2.5 bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] text-[#F8FAFC] text-sm font-medium rounded-[10px] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2B5B7A] dark:focus-visible:outline-[#7FB4D4]"
    >
      <RefreshCw
        className={`w-4 h-4 shrink-0 ${isChecking ? "animate-spin" : ""}`}
        aria-hidden="true"
      />
      <span>
        {isChecking ? t.maintenance.retryingBtn : t.maintenance.retryBtn}
      </span>
    </button>
  );
}
