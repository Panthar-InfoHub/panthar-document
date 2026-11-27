"use client";

import React from "react";
import { CompanyConfig } from "@/types/document";
import { KavachHeader } from "./KavachHeader";
import { KavachSecondaryHeader } from "./KavachSecondaryHeader";
import { KavachFooter } from "./KavachFooter";
import { KavachWatermark } from "./KavachWatermark";

interface KavachLetterheadProps {
  companyConfig?: CompanyConfig;
  pageNumber?: number;
  totalPages?: number;
  isSecondary?: boolean;
  children: React.ReactNode;
  contentClassName?: string;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const KavachLetterhead: React.FC<KavachLetterheadProps> = ({
  companyConfig,
  pageNumber = 1,
  totalPages,
  isSecondary = false,
  children,
  contentClassName,
}) => {
  const showSecondaryHeader = isSecondary || pageNumber > 1;

  return (
    <div
      className="a4-page w-[595px] h-[842px] bg-[#FBFEF3] text-black relative flex flex-col justify-between shadow-2xl rounded-sm print:shadow-none overflow-hidden select-none mb-8 last:mb-0"
      style={{
        width: "595px",
        height: "842px",
        minWidth: "595px",
        maxWidth: "595px",
        boxSizing: "border-box",
      }}
    >
      {/* 1. Official Header (Primary Graphic Header on Page 1, Clean Secondary Header on Page 2+) */}
      {showSecondaryHeader ? (
        <KavachSecondaryHeader companyConfig={companyConfig} />
      ) : (
        <KavachHeader companyConfig={companyConfig} />
      )}

      {/* 2. Official Right Vertical Watermark (KavachX) */}
      <KavachWatermark isSecondary={showSecondaryHeader} pageNumber={pageNumber} />

      {/* 3. Document Body Content with min-h-0 so it never pushes the footer out (39px left/right/bottom margins, 16px top padding) */}
      <div
        className={`relative z-10 flex-1 min-h-0 px-[39px] pt-[16px] pb-[16px] flex flex-col justify-between text-left select-text ${
          contentClassName ?? ""
        }`}
        style={{
          boxSizing: "border-box",
          fontFamily: FONT_INTER,
          fontSize: "11px",
          fontWeight: 400,
          letterSpacing: "0.015em",
          lineHeight: 1.5,
          color: "#000000",
        }}
      >
        {children}
      </div>

      {/* 4. Universal Solid Black Footer (Always pinned at bottom) */}
      <KavachFooter
        companyConfig={companyConfig}
        pageNumber={pageNumber}
        totalPages={totalPages}
      />
    </div>
  );
};
