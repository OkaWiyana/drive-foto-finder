import React from "react";
import { SAWERIA_URL, FEEDBACK_FORM_URL } from "@/lib/links";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 py-6">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-300">
        <p className="flex items-center gap-1.5 flex-wrap justify-center sm:justify-start">
          <span>© 2026 Drive Face Finder </span>
          <span>| Created by</span>
          <a
            href="https://github.com/OkaWiyana"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-zinc-900 dark:text-zinc-100 hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 transition-colors inline-flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
          >
            <span>Oka Wiyana</span>
          </a>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          {FEEDBACK_FORM_URL && (
            <a
              href={FEEDBACK_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 font-medium text-zinc-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
            >
              Kirim Masukan
            </a>
          )}
          {FEEDBACK_FORM_URL && SAWERIA_URL && (
            <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">
              •
            </span>
          )}
          {SAWERIA_URL && (
            <a
              href={SAWERIA_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="py-1 font-medium text-indigo-700 dark:text-indigo-300 hover:text-indigo-800 dark:hover:text-indigo-200 underline underline-offset-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
            >
              Dukung via Saweria
            </a>
          )}
          {(FEEDBACK_FORM_URL || SAWERIA_URL) && (
            <span
              aria-hidden="true"
              className="hidden md:inline text-zinc-300 dark:text-zinc-700"
            >
              •
            </span>
          )}
          <span className="hidden md:inline text-zinc-500 dark:text-zinc-400">
            Client-side AI • Zero Database
          </span>
        </div>
      </div>
    </footer>
  );
}
