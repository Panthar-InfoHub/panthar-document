"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";

interface KavachCertificateFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const PAGE_W = 794;
const PAGE_H = 1123;

const formatShortDate = (s: string | undefined, fallback: string): string => {
  if (!s || !s.trim()) return fallback;
  const str = s.trim();

  // If already formatted like DD/MM/YYYY or DD-MM-YYYY, pass through
  if (/^\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4}$/.test(str)) {
    return str.replace(/-/g, "/");
  }

  // ISO format: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
  if (isoMatch) {
    const dayPadded = String(isoMatch[3]).padStart(2, "0");
    const monthPadded = String(isoMatch[2]).padStart(2, "0");
    return `${dayPadded}/${monthPadded}/${isoMatch[1]}`;
  }

  return str;
};

export const KavachCertificateFormat: React.FC<KavachCertificateFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  // Candidate Name (Title Case e.g. "Samira Hadid" or "Palak")
  const rawCandidateName = documentData.candidateName?.trim() || "Samira Hadid";
  const candidateName = rawCandidateName
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");

  // Increased font size for prominent calligraphy script matching Figma
  const nameFontSize =
    candidateName.length > 24 ? 54 :
    candidateName.length > 18 ? 64 :
    candidateName.length > 14 ? 72 :
    80;

  // Dynamic Certificate Appreciation Description
  const defaultCertificateDescription =
    "In recognition of your valuable contributions,\ndedication and continuous support.\nThank you for being an important part\nof this journey.";

  const certificateDescription =
    documentData.certificateDescription?.trim() ||
    documentData.customBodyContent?.trim() ||
    defaultCertificateDescription;

  // Auto-scale typography based on text length to prevent any overlapping
  const descLen = certificateDescription.length;
  const descFontSize = descLen > 240 ? 11.5 : descLen > 140 ? 12.5 : 13.5;
  const descLineHeight = descLen > 240 ? 18 : descLen > 140 ? 21 : 23;
  const descTop = descLen > 240 ? 665 : descLen > 140 ? 672 : 680;
  const descWidth = descLen > 240 ? 540 : descLen > 140 ? 510 : 480;

  // Signee & Authority Info
  const rawSigneeName = companyConfig?.signeeName?.trim() || "ABHAY NAMDEV";
  const upperSignee = rawSigneeName.toUpperCase();
  const signeeName = upperSignee.startsWith("MR.")
    ? upperSignee
    : upperSignee.startsWith("MR ")
      ? `MR. ${upperSignee.slice(3).trim()}`
      : `MR. ${upperSignee}`;
  const signeeTitle = companyConfig?.signeeTitle?.trim() || "Founder & CEO";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  // Serial Number & Date Of Certification
  const serialNo = documentData.docNumber?.trim() || "KX-DOC-2026-0018";
  const certDate = formatShortDate(documentData.issueDate, "14/11/2026");

  return (
    <div
      className="a4-page relative shadow-2xl rounded-sm print:shadow-none overflow-hidden select-none bg-white text-black"
      style={{
        width: `${PAGE_W}px`,
        height: `${PAGE_H}px`,
        minWidth: `${PAGE_W}px`,
        minHeight: `${PAGE_H}px`,
        maxWidth: `${PAGE_W}px`,
        maxHeight: `${PAGE_H}px`,
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Alex+Brush&family=Great+Vibes&family=Montserrat:wght@300;400;500;600&display=swap');
        @font-face {
          font-family: 'Andasia';
          src: local('Andasia'), local('Andasia Script'),
               url('/kavach-certificate/Andasia.otf') format('opentype'),
               url('/kavach-certificate/Andasia.ttf') format('truetype');
          font-weight: normal;
          font-style: normal;
        }
      `}</style>

      {/* ================= LAYER 0: BASE KAVACHX CERTIFICATE BACKGROUND ================= */}
      {/* High-resolution A4 border and background artwork */}
      {/* eslint-disable-next-html-link */}
      <img
        src="/kavach-certificate/bg.png"
        alt="KavachX Certificate Background"
        className="pointer-events-none select-none"
        style={{
          position: "absolute",
          inset: 0,
          width: `${PAGE_W}px`,
          height: `${PAGE_H}px`,
          zIndex: 0,
          objectFit: "fill",
        }}
      />

      {/* ================= LAYER 1: CERTIFICATE TITLE VECTOR ================= */}
      {/* Exact "CERTIFICATE OF APPRECIATION" vector typography */}
      {/* eslint-disable-next-html-link */}
      <img
        src="/kavach-certificate/certficate.svg"
        alt="Certificate of Appreciation"
        className="pointer-events-none select-none"
        style={{
          position: "absolute",
          top: "325px",
          left: `${(PAGE_W - 500) / 2}px`,
          width: "500px",
          height: "auto",
          objectFit: "contain",
          zIndex: 10,
        }}
      />

      {/* Decorative Divider Line */}
      <div
        style={{
          position: "absolute",
          top: "458px",
          left: `${(PAGE_W - 80) / 2}px`,
          width: "80px",
          height: "1.5px",
          background: "#1E1E1E",
          zIndex: 10,
        }}
      />

      {/* ================= LAYER 2: "PROUDLY PRESENTED TO" VECTOR ================= */}
      {/* eslint-disable-next-html-link */}
      <img
        src="/kavach-certificate/proudly.svg"
        alt="Proudly Presented To"
        className="pointer-events-none select-none"
        style={{
          position: "absolute",
          top: "500px",
          left: `${(PAGE_W - 230) / 2}px`,
          width: "230px",
          height: "auto",
          objectFit: "contain",
          zIndex: 10,
        }}
      />

      {/* ================= LAYER 3: DYNAMIC CANDIDATE NAME ================= */}
      <h2
        className="text-center pointer-events-auto select-text text-[#1E1E1E]"
        style={{
          position: "absolute",
          top: "550px",
          left: 0,
          width: "100%",
          fontSize: `${nameFontSize}px`,
          lineHeight: "1.1",
          fontFamily: "'Andasia', 'Alex Brush', 'Great Vibes', cursive",
          fontWeight: 400,
          zIndex: 20,
        }}
      >
        {candidateName}
      </h2>

      

      {/* ================= LAYER 5: DYNAMIC CERTIFICATE DESCRIPTION (MONTSERRAT) ================= */}
      <div
        className="pointer-events-auto select-text text-center text-[#222222]"
        style={{
          position: "absolute",
          top: `${descTop}px`,
          left: `${(PAGE_W - descWidth) / 2}px`,
          width: `${descWidth}px`,
          fontSize: `${descFontSize}px`,
          lineHeight: `${descLineHeight}px`,
          letterSpacing: "0.05em",
          fontFamily: "'Montserrat', sans-serif",
          fontWeight: 400,
          whiteSpace: "pre-line",
          zIndex: 20,
        }}
      >
        {certificateDescription}
      </div>

      {/* ================= LAYER 6: AUTHORIZED SIGNATORY (LEFT SIDE) ================= */}
      {/* Signature above the line */}
      {hasSignature && (
        // eslint-disable-next-html-link
        <img
          src="/certificate/sign.svg"
          alt="Authorized Signature"
          className="pointer-events-none select-none"
          style={{
            position: "absolute",
            top: "788px",
            left: `${167}px`,
            width: "120px",
            height: "72px",
            objectFit: "contain",
            zIndex: 20,
          }}
        />
      )}
      {hasStamp && (
        <div
          style={{
            position: "absolute",
            top: "780px",
            left: hasSignature ? "230px" : "190px",
            zIndex: 25,
          }}
        >
          <OfficialCompanyStamp isPanther={false} />
        </div>
      )}
      {/* Signee Name below the line */}
      <p
        className="text-center select-text font-semibold uppercase text-[#1E1E1E]"
        style={{
          position: "absolute",
          top: "870px",
          left: `${87}px`,
          width: "280px",
          fontSize: "13.5px",
          lineHeight: "17px",
          letterSpacing: "0.08em",
          fontFamily: "'Montserrat', sans-serif",
          zIndex: 20,
        }}
      >
        {signeeName}
      </p>
      {/* Signee Title */}
      <p
        className="text-center select-text font-medium text-[#555555]"
        style={{
          position: "absolute",
          top: "890px",
          left: `${87}px`,
          width: "280px",
          fontSize: "12px",
          lineHeight: "15px",
          letterSpacing: "0.04em",
          fontFamily: "'Montserrat', sans-serif",
          zIndex: 20,
        }}
      >
        {signeeTitle}
      </p>

      {/* ================= LAYER 7: SERIAL NUMBER & DATE (RIGHT SIDE) ================= */}
      {/* Serial Number above the line */}
      <p
        className="text-center select-text text-[#222222]"
        style={{
          position: "absolute",
          top: "836px",
          left: `${628 - 175}px`,
          width: "280px",
          fontSize: "12.5px",
          lineHeight: "16px",
          letterSpacing: "0.04em",
          fontFamily: "'Montserrat', sans-serif",
          zIndex: 20,
        }}
      >
        Serial Number <span className="font-semibold text-black">{serialNo}</span>
      </p>
      {/* Date Of Certification below the line */}
      <p
        className="text-center select-text text-[#222222]"
        style={{
          position: "absolute",
          top: "870px",
          left: `${628 - 185}px`,
          width: "280px",
          fontSize: "12.5px",
          lineHeight: "16px",
          letterSpacing: "0.04em",
          fontFamily: "'Montserrat', sans-serif",
          zIndex: 20,
        }}
      >
        Date Of Certification <span className="font-semibold text-black">{certDate}</span>
      </p>
    </div>
  );
};

