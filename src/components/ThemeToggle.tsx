"use client";

import React, { useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";
import { useI18n } from "@/lib/i18n";

const STORAGE_KEY = "dff-theme";

export function ThemeToggle() {
  const { t } = useI18n();
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const isDark = document.documentElement.classList.contains("dark");
    setTheme(isDark ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    if (next === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage failures in restricted browsing modes
    }
  };

  const label =
    !mounted || theme === "dark" ? t.themeToggle.toLight : t.themeToggle.toDark;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className="min-h-11 min-w-11 sm:min-h-9 sm:min-w-9 px-2.5 py-1.5 rounded-[10px] text-xs font-medium text-[#52525B] dark:text-[#A6A6AE] hover:text-[#141416] dark:hover:text-[#F4F4F5] bg-[#ECECEE] dark:bg-[#222226] hover:bg-[#E2E2E6] dark:hover:bg-[#2C2C32] border border-[#DCDCE0] dark:border-[#2D2D32] transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]"
    >
      {mounted && theme === "light" ? (
        <Moon className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Sun className="w-4 h-4" aria-hidden="true" />
      )}
      {/* <span className="hidden md:inline">
        {mounted && theme === "light"
          ? t.themeToggle.darkText
          : t.themeToggle.lightText}
      </span> */}
    </button>
  );
}
