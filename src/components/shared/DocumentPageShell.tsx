"use client";

import React from "react";
import { CompanyConfig } from "@/types/document";
import { PantharHeader } from "../panther/letterhead/PantherHeader";
import { PantharFooter } from "../panther/letterhead/PantherFooter";
import { PantherSecondaryFooter } from "../panther/letterhead/PantherSecondaryFooter";
import { KavachHeader } from "../kavachx/letterhead/KavachHeader";
import { KavachSecondaryHeader } from "../kavachx/letterhead/KavachSecondaryHeader";
import { KavachFooter } from "../kavachx/letterhead/KavachFooter";
import { KavachWatermark } from "../kavachx/letterhead/KavachWatermark";

const PANTHER_WATERMARK_BASE64 =
  "data:image/png;base64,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";

interface DocumentPageShellProps {
  companyConfig?: CompanyConfig;
  pageNumber: number;
  totalPages?: number;
  children: React.ReactNode;
  contentClassName?: string;
  contentStyle?: React.CSSProperties;
}

export const DocumentPageShell: React.FC<DocumentPageShellProps> = ({
  companyConfig,
  pageNumber,
  totalPages,
  children,
  contentClassName = "px-[39px] pt-[16px] pb-[16px]",
  contentStyle,
}) => {
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const showSecondary = pageNumber > 1;

  return (
    <div
      key={pageNumber}
      className={`a4-page w-[595px] h-[842px] ${
        isPanther ? "bg-white" : "bg-[#FBFEF3]"
      } text-black relative flex flex-col justify-between shadow-2xl rounded-sm print:shadow-none overflow-hidden select-none mb-8 last:mb-0`}
      style={{
        width: "595px",
        height: "842px",
        minWidth: "595px",
        maxWidth: "595px",
        boxSizing: "border-box",
      }}
    >
      {/* 1. Official Header (Panther: Identical PantharHeader on ALL pages; Kavach: Primary 175px on Page 1, Compact 28px on Page 2+) */}
      {isPanther ? (
        <PantharHeader />
      ) : showSecondary ? (
        <KavachSecondaryHeader companyConfig={companyConfig} />
      ) : (
        <KavachHeader companyConfig={companyConfig} />
      )}

      {/* 2. Official Watermark */}
      {isPanther ? (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
          {/* eslint-disable-next-html-link */}
          <img
            src={PANTHER_WATERMARK_BASE64}
            alt="Panther Watermark"
            className="w-[110mm] h-[110mm] object-contain opacity-[0.06] grayscale contrast-50"
          />
        </div>
      ) : (
        <KavachWatermark isSecondary={showSecondary} pageNumber={pageNumber} />
      )}

      {/* 3. Document Body Content (Symmetrical 39px Left/Right/Bottom margins, 16px Top padding) */}
      <div
        className={`relative z-10 flex-1 min-h-0 flex flex-col justify-start text-left select-text ${contentClassName}`}
        style={{
          boxSizing: "border-box",
          ...contentStyle,
        }}
      >
        {children}
      </div>

      {/* 4. Footer (Panther: Graphic 106px on Page 1, Compact 32px on Page 2+; Kavach: 32px on all pages) */}
      {isPanther ? (
        showSecondary ? (
          <PantherSecondaryFooter />
        ) : (
          <PantharFooter />
        )
      ) : (
        <KavachFooter
          companyConfig={companyConfig}
          pageNumber={pageNumber}
          totalPages={totalPages}
        />
      )}
    </div>
  );
};

