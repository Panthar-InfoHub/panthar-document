"use client";

import React from "react";
import { CompanyConfig } from "@/types/document";

interface KavachHeaderProps {
  companyConfig?: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

const W = 595;
const H = 175;

export const KavachHeader: React.FC<KavachHeaderProps> = ({ companyConfig }) => {
  const tagline =
    companyConfig?.companyTagline ||
    "Safety Infrastructure Built for Organizations That Can't Afford Failure";
  const cinNo = companyConfig?.registrationNo || "U62099UP2026PTC241435";
  const formattedCin = cinNo.startsWith("CIN") ? cinNo : `CIN No. :- ${cinNo}`;

  return (
    <header className="w-full bg-[#FBFEF3] select-none relative z-10 shrink-0">
      <div
        className="relative mx-auto w-full select-none overflow-hidden bg-[#FBFEF3]"
        style={{
          width: `${W}px`,
          height: `${H}px`,
        }}
      >
        {/* ---------- Right Solid Black Geometric Triangle Wedge ---------- */}
        <svg
          width={W}
          height={H}
          className="absolute p-[0.9] top-0 left-0  pointer-events-none"
          style={{ width: `${W}px`, height: `${H}px` }}
          viewBox={`0 0 ${W} ${H}`}
          aria-hidden="true"
        >
          <polygon points="595,8 452,90.5 595,173" fill="#000000" />
        </svg>

        {/* ---------- Left Circular Brandmark Badge (89px x 89px) ---------- */}
        <div
          className="absolute pointer-events-none select-none"
          style={{
            left: "24px",
            top: "33px",
            width: "89px",
            height: "89px",
          }}
        >
          {/* eslint-disable-next-html-link */}
          <img
            src="/kavachX/kavachX_circle_badge.png"
            alt="KavachX"
            style={{ width: "89px", height: "89px" }}
            className="w-[89px] h-[89px] object-contain block pointer-events-none select-none"
          />
        </div>

        {/* ---------- Middle Company Info Block ---------- */}
        <div
          className="absolute flex flex-col justify-center text-black"
          style={{
            left: "130px",
            top: "32px",
            maxWidth: "320px",
          }}
        >
          {/* Company Name Logo / Wordmark (240px width) */}
          <div className="flex items-center mb-[7px]">
            {/* eslint-disable-next-html-link */}
            <img
              src="/kavachX/kavachX_wordmark.png"
              alt="KavachX Pvt. Ltd."
              style={{ width: "240px", height: "auto" }}
              className="block pointer-events-none select-none"
            />
          </div>

          {/* Tagline (2 Lines) */}
          <p
            className="text-[#1a1a1a] font-normal mb-[7px]"
            style={{
              fontFamily: FONT_INTER,
              fontSize: "13px",
              lineHeight: 1.36,
              letterSpacing: "0.01em",
            }}
          >
            {tagline.includes("That Can't Afford Failure") ? (
              <>
                Safety Infrastructure Built for Organizations
                <br />
                That Can&apos;t Afford Failure
              </>
            ) : (
              tagline
            )}
          </p>

          {/* CIN Number */}
          <p
            className="text-black font-semibold whitespace-nowrap"
            style={{
              fontFamily: FONT_INTER,
              fontSize: "12px",
              lineHeight: 1.25,
              letterSpacing: "0.015em",
            }}
          >
            {formattedCin}
          </p>
        </div>
      </div>
    </header>
  );
};
