"use client";

import React from "react";

interface KavachWatermarkProps {
  isSecondary?: boolean;
  pageNumber?: number;
}

export const KavachWatermark: React.FC<KavachWatermarkProps> = ({
  isSecondary,
  pageNumber,
}) => {
  const isSecondaryPage =
    isSecondary ?? (pageNumber !== undefined ? pageNumber > 1 : false);

  // Page 1: starts below the header triangle wedge (top: 144px, height: 651px, width: 79px)
  // Page 2+: full page height above footer (top: 0px, height: 810px, width: 98px)
  const top = isSecondaryPage ? "0px" : "144px";
  const height = isSecondaryPage ? "810px" : "651px";
  const width = isSecondaryPage ? "98px" : "79px";
  const right = "2px";

  return (
    <div
      className="absolute pointer-events-none select-none z-0 overflow-hidden"
      style={{
        top,
        right,
        width,
        height,
      }}
      aria-hidden="true"
    >
      {/* eslint-disable-next-html-link */}
      <img
        src="/kavachX/kavachXWatermark.png"
        alt="KavachX Watermark"
        style={{
          width,
          height,
        }}
        className="object-contain block opacity-100 pointer-events-none select-none"
      />
    </div>
  );
};
