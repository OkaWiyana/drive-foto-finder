"use client";

import React from "react";
import { ShieldCheck, CheckCircle2, ChevronDown, Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export function FaqAndGuideSection() {
  const { t } = useI18n();

  return (
    <>
      <section
        aria-labelledby="guide-main-heading"
        className="mt-14 pt-12 border-t border-[#DCDCE0] dark:border-[#2D2D32] space-y-12"
      >
        {/* Editorial Split Guide */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Core Explanation, Folder Requirement & Direct Action */}
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-3">
              <h1
                id="guide-main-heading"
                className="text-2xl sm:text-3xl font-bold tracking-tight leading-[1.2] text-[#141416] dark:text-[#F4F4F5]"
              >
                {t.guide.mainTitle}
              </h1>
              <p className="text-sm sm:text-base text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                {t.guide.mainSub}
              </p>
            </div>

            <div className="p-4 rounded-xl bg-[#FBF3E6]/75 dark:bg-[#282117]/80 border border-[#E8CFA6] dark:border-[#443825] space-y-1">
              <p className="text-xs font-semibold text-[#7A4812] dark:text-[#E5BE8A]">
                {t.guide.reqTitle}
              </p>
              <p className="text-xs text-[#7A4812] dark:text-[#E5BE8A]/90 leading-relaxed">
                {t.guide.reqBody}
              </p>
            </div>

            <div className="pt-1">
              <a
                href="#drive-folder-url"
                className="min-h-11 w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[10px] bg-[#2B5B7A] hover:bg-[#214861] dark:bg-[#306687] dark:hover:bg-[#27536E] text-[#F8FAFC] text-xs sm:text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F5F5F6] dark:focus-visible:ring-offset-[#111113]"
              >
                <Search className="w-4 h-4" aria-hidden="true" />
                <span>{t.guide.ctaBtn}</span>
              </a>
            </div>
          </div>

          {/* Right Column: Visual Vertical Tutorial Spine */}
          <div className="lg:col-span-7 bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DCDCE0] dark:border-[#2D2D32] rounded-xl p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-5 border-b border-[#DCDCE0] dark:border-[#2D2D32]">
              <h2 className="text-base sm:text-lg font-bold text-[#141416] dark:text-[#F4F4F5]">
                {t.guide.stepsTitle}
              </h2>
              <span className="text-xs font-medium text-[#52525B] dark:text-[#A6A6AE]">
                {t.guide.stepsSub}
              </span>
            </div>

            <ol className="space-y-0">
              {/* Step 01 */}
              <li className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-10 h-10 rounded-[10px] bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#7FB4D4] border border-[#C2D4E0] dark:border-[#2A3B48] font-mono text-sm font-bold flex items-center justify-center">
                    01
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-px flex-1 bg-[#DCDCE0] dark:bg-[#2D2D32] my-2"
                  />
                </div>
                <div className="pb-6 space-y-2 min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {t.guide.step1Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                    {t.guide.step1Desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                    <span className="font-mono px-2.5 py-1 rounded-md bg-[#ECECEE] dark:bg-[#222226] text-[#141416] dark:text-[#F4F4F5] border border-[#DCDCE0] dark:border-[#2D2D32] max-w-full truncate">
                      drive.google.com/drive/folders/...
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#9EC4DC] border border-[#C2D4E0] dark:border-[#2A3B48] font-medium">
                      {t.guide.step1ChipAction}
                    </span>
                  </div>
                </div>
              </li>

              {/* Step 02 */}
              <li className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-10 h-10 rounded-[10px] bg-[#EBF1F6] dark:bg-[#19232B] text-[#21455E] dark:text-[#7FB4D4] border border-[#C2D4E0] dark:border-[#2A3B48] font-mono text-sm font-bold flex items-center justify-center">
                    02
                  </span>
                  <span
                    aria-hidden="true"
                    className="w-px flex-1 bg-[#DCDCE0] dark:bg-[#2D2D32] my-2"
                  />
                </div>
                <div className="pb-6 space-y-2 min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {t.guide.step2Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                    {t.guide.step2Desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-md bg-[#E7F3EE] dark:bg-[#1A2622] text-[#1E513E] dark:text-[#93CCB5] border border-[#B4D7C5] dark:border-[#2A3E36] font-medium">
                      {t.guide.step2ChipFront}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border border-[#DCDCE0] dark:border-[#2D2D32]">
                      {t.guide.step2ChipSide}
                    </span>
                  </div>
                </div>
              </li>

              {/* Step 03 */}
              <li className="flex gap-4">
                <div className="flex flex-col items-center shrink-0">
                  <span className="w-10 h-10 rounded-[10px] bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] font-mono text-sm font-bold flex items-center justify-center">
                    03
                  </span>
                </div>
                <div className="space-y-2 min-w-0">
                  <h3 className="text-sm sm:text-base font-semibold text-[#141416] dark:text-[#F4F4F5]">
                    {t.guide.step3Title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                    {t.guide.step3Desc}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px]">
                    <span className="px-2.5 py-1 rounded-md bg-[#ECECEE] dark:bg-[#222226] text-[#52525B] dark:text-[#A6A6AE] border border-[#DCDCE0] dark:border-[#2D2D32]">
                      {t.guide.step3ChipPreview}
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] font-medium">
                      {t.guide.step3ChipDownload}
                    </span>
                  </div>
                </div>
              </li>
            </ol>
          </div>
        </div>

        {/* Section: Privacy Guarantee */}
        <div className="bg-[#E7F3EE]/70 dark:bg-[#1A2622] border border-[#B4D7C5] dark:border-[#2A3E36] rounded-xl p-6 sm:p-7 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-[10px] bg-[#2B5B7A] dark:bg-[#306687] text-[#F8FAFC] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#141416] dark:text-[#F4F4F5]">
                {t.guide.privacyTitle}
              </h2>
              <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE] mt-0.5">
                {t.guide.privacySub}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#1E513E] dark:text-[#93CCB5] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.guide.privacyItem1Title}
                </h3>
                <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                  {t.guide.privacyItem1Desc}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <CheckCircle2
                className="w-4 h-4 text-[#1E513E] dark:text-[#93CCB5] mt-0.5 shrink-0"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-semibold text-[#141416] dark:text-[#F4F4F5]">
                  {t.guide.privacyItem2Title}
                </h3>
                <p className="text-xs text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                  {t.guide.privacyItem2Desc}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Section: FAQ */}
        <div className="space-y-6">
          <div className="space-y-1.5">
            <h2 className="text-lg sm:text-xl font-bold text-[#141416] dark:text-[#F4F4F5]">
              {t.guide.faqTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE]">
              {t.guide.faqSub}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            {t.guide.faqs.map((faq) => (
              <details
                key={faq.q}
                className="group bg-[#FFFFFF] dark:bg-[#18181B] border border-[#DCDCE0] dark:border-[#2D2D32] rounded-xl p-4 sm:p-5 [&_summary::-webkit-details-marker]:hidden cursor-pointer transition-colors hover:border-[#71717A] dark:hover:border-[#75757E]"
              >
                <summary className="min-h-11 sm:min-h-0 flex items-center justify-between font-semibold text-sm text-[#141416] dark:text-[#F4F4F5] select-none rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2B5B7A] dark:focus-visible:ring-[#7FB4D4]">
                  <span>{faq.q}</span>
                  <ChevronDown
                    className="w-4 h-4 text-[#52525B] dark:text-[#A6A6AE] group-open:rotate-180 transition-transform duration-150 shrink-0 ml-2"
                    aria-hidden="true"
                  />
                </summary>
                <p className="mt-3 text-xs sm:text-sm text-[#52525B] dark:text-[#A6A6AE] leading-relaxed">
                  {faq.a}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Structured Data: WebApplication & FAQPage Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            {
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "DriveFace Finder",
              applicationCategory: "PhotographyApplication",
              operatingSystem: "Web Browser",
              author: {
                "@type": "Person",
                name: "Oka Wiyana",
                url: "https://github.com/OkaWiyana",
              },
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "IDR",
              },
            },
            {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: t.guide.faqs.map((faq) => ({
                "@type": "Question",
                name: faq.q,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.a,
                },
              })),
            },
          ]),
        }}
      />
    </>
  );
}
