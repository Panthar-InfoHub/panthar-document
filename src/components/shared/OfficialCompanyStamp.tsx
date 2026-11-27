"use client";

import React from "react";

interface OfficialCompanyStampProps {
  isPanther?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

export const OfficialCompanyStamp: React.FC<OfficialCompanyStampProps> = ({
  isPanther = false,
  className = "",
  style,
}) => {
  // KavachX stamp: 231x82 ratio (~2.8:1). Display: ~154px x 55px
  // Panther stamp: 115x88 ratio (~1.3:1). Display: ~100px x 76px
  const stampSrc = isPanther
    ? "/panther/pantherStamp.png"
    : "/kavachX/kavachxStamp.png";

  const width = isPanther ? 100 : 154;
  const height = isPanther ? 76 : 55;

  return (
    <div
      className={`pointer-events-none select-none z-10 ${className}`}
      style={{
        display: "inline-block",
        ...style,
      }}
      aria-hidden="true"
    >
      {/* eslint-disable-next-html-link */}
      <img
        src={stampSrc}
        alt={isPanther ? "Panther Official Seal Stamp" : "KavachX Official Seal Stamp"}
        width={width}
        height={height}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          maxWidth: "none",
        }}
        className="object-contain block pointer-events-none select-none"
      />
    </div>
  );
};

