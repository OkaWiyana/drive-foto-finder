import React from "react";

interface BrandLogoProps {
  className?: string;
}

export function BrandLogo({ className = "w-9 h-9" }: BrandLogoProps) {
  return (
    <div
      className={`${className} rounded-[10px] p-1 bg-[#F5F5F6] dark:bg-[#111113] border border-[#DCDCE0] dark:border-[#2D2D32] inline-flex items-center justify-center shrink-0 transition-colors`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 120 120" fill="none" className="w-full h-full">
        <line
          x1="25"
          y1="79"
          x2="49.5"
          y2="31"
          className="stroke-[#2B5B7A] dark:stroke-[#306687]"
          strokeWidth="11.5"
          strokeLinecap="round"
        />
        <line
          x1="70.5"
          y1="31"
          x2="95"
          y2="79"
          className="stroke-[#306687] dark:stroke-[#7FB4D4]"
          strokeWidth="11.5"
          strokeLinecap="round"
        />
        <line
          x1="37"
          y1="93"
          x2="83"
          y2="93"
          className="stroke-[#141416] dark:stroke-[#F4F4F5]"
          strokeWidth="11.5"
          strokeLinecap="round"
        />
        <circle
          cx="60"
          cy="64"
          r="14"
          className="stroke-[#2B5B7A] dark:stroke-[#7FB4D4]"
          strokeWidth="6.5"
        />
        <circle
          cx="60"
          cy="64"
          r="5.5"
          className="fill-[#141416] dark:fill-[#F4F4F5]"
        />
      </svg>
    </div>
  );
}
