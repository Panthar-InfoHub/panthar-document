"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";

interface PantharCertificateFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_CINZEL = "var(--font-cinzel), 'Cinzel', Georgia, serif";
const FONT_PLAYFAIR = "var(--font-playfair), 'Playfair Display', Georgia, serif";
const FONT_CASLON = "'Libre Caslon Text', var(--font-cinzel), 'Cinzel', Georgia, serif";

const PAGE_W = 794;
const PAGE_H = 1123;

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const getOrdinalSuffix = (day: number): string => {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
};

/** Formats dates to "02nd February 2026" */
const formatLongDate = (s: string | undefined, fallback: string): string => {
  if (!s || !s.trim()) return fallback;
  const str = s.trim();

  // If already contains a full month name, pass through
  if (MONTHS.some((m) => str.includes(m))) {
    return str;
  }

  // ISO format: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
  if (isoMatch) {
    const year = isoMatch[1];
    const monthIdx = Number(isoMatch[2]) - 1;
    const dayNum = Number(isoMatch[3]);
    const dayPadded = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
    const suffix = getOrdinalSuffix(dayNum);
    const monthName = MONTHS[monthIdx] || "";
    return `${dayPadded}${suffix} ${monthName} ${year}`;
  }

  // Slash/Dash format: DD/MM/YYYY or DD-MM-YYYY
  const slashMatch = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/.exec(str);
  if (slashMatch) {
    const dayNum = Number(slashMatch[1]);
    const monthIdx = Number(slashMatch[2]) - 1;
    const year = slashMatch[3];
    const dayPadded = dayNum < 10 ? `0${dayNum}` : `${dayNum}`;
    const suffix = getOrdinalSuffix(dayNum);
    const monthName = MONTHS[monthIdx] || "";
    return `${dayPadded}${suffix} ${monthName} ${year}`;
  }

  return str;
};

/** Formats dates to "13/06/2026" */
const formatShortDate = (s: string | undefined, fallback: string): string => {
  if (!s || !s.trim()) return fallback;
  const str = s.trim();

  // Already DD/MM/YYYY
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(str)) {
    return str;
  }

  // ISO format: YYYY-MM-DD
  const isoMatch = /^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(str);
  if (isoMatch) {
    const dayPadded = String(isoMatch[3]).padStart(2, "0");
    const monthPadded = String(isoMatch[2]).padStart(2, "0");
    return `${dayPadded}/${monthPadded}/${isoMatch[1]}`;
  }

  // Dash format: DD-MM-YYYY
  const dashMatch = /^(\d{1,2})-(\d{1,2})-(\d{4})/.exec(str);
  if (dashMatch) {
    const dayPadded = String(dashMatch[1]).padStart(2, "0");
    const monthPadded = String(dashMatch[2]).padStart(2, "0");
    return `${dayPadded}/${monthPadded}/${dashMatch[3]}`;
  }

  return str;
};

/** Normalizes duration text to hyphenated e.g. "3-Month" */
const cleanDuration = (raw: string | undefined, fallback: string): string => {
  const trimmed = raw?.trim() || "";
  if (!trimmed) return fallback;
  const m = trimmed.match(/^(\d+)\s*-?\s*months?/i);
  if (m) {
    return `${m[1]}-Month`;
  }
  if (/^\d+$/.test(trimmed)) {
    return `${trimmed}-Month`;
  }
  return trimmed;
};

export const PantharCertificateFormat: React.FC<PantharCertificateFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  // Candidate Name
  const rawCandidateName = documentData.candidateName?.trim() || "NIHAL AHIRWAR";
  const candidateName = rawCandidateName.toUpperCase();

  // Title case for commendation body (e.g. "PALAK" -> "Palak", "SHUBHAM KUMAR" -> "Shubham Kumar")
  const formattedCandidateTitle = rawCandidateName
    .toLowerCase()
    .split(/\s+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");

  // Pronoun detection (Her / His)
  const femaleNames = new Set([
    "palak", "priya", "pooja", "neha", "ananya", "shreya", "sneha", "aarti",
    "ritu", "riya", "simran", "divya", "tanvi", "sakshi", "muskan", "khushi",
    "ishita", "aditi", "kavya", "deepika", "radhika", "komal", "swati", "megha",
    "anjali", "nandini", "aarushi", "monika", "sonam", "jyoti", "meena", "richa"
  ]);
  const firstName = rawCandidateName.trim().split(/\s+/)[0]?.toLowerCase() || "";
  const rawGender = (documentData as unknown as { gender?: string }).gender?.toLowerCase();
  const isFemale = rawGender === "female" || rawGender === "f" || femaleNames.has(firstName);
  const pronounPossessive = isFemale ? "Her" : "His";

  const rawRole = documentData.role?.trim() || "UI/UX Designer Intern";
  const role = rawRole.toLowerCase().endsWith("intern") ? rawRole : `${rawRole} Intern`;

  const durationText = cleanDuration(documentData.probationPeriod, "3-Month");

  // Dates
  const startDate = formatLongDate(documentData.joiningDate, "23th June 2026");
  const endDate = formatLongDate(documentData.expiryDate, "23th September 2026");
  const certDate = formatShortDate(documentData.issueDate, "23/09/2026");
  const serialNo = documentData.docNumber?.trim() || "PTHUB-020226015";

  // Company and Signee
  const rawCompanyName = companyConfig?.companyName?.trim() || "Panthar Infohub Pvt. Ltd.";
  // Strip trailing periods so adding a period at sentence end never yields ".."
  const cleanCompanyName = rawCompanyName.replace(/\.+$/, "");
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

  // Check if custom citation description is provided
  const isCustomDescription = Boolean(
    documentData.certificateDescription &&
    documentData.certificateDescription.trim().length > 0 &&
    !documentData.certificateDescription.includes("valuable contributions,\ndedication")
  );

  // Responsive font size & letter-spacing for candidate name
  const nameFontSize =
    candidateName.length > 20 ? 28 :
      candidateName.length > 14 ? 32 :
        38;
  const nameLetterSpacing =
    candidateName.length > 20 ? "0.18em" :
      candidateName.length > 14 ? "0.22em" :
        "0.28em";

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
        @import url('https://fonts.googleapis.com/css2?family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&display=swap');
      `}</style>
   
      <img
        src="/certificate/bg-page.svg"
        alt="Certificate Border Frame"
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

      {/* ================= LAYER 1 (z-10): STATIC TEMPLATE ARTWORK ================= */}
      {/* Sits on top of the border frame, underneath the marble texture */}
      <div
        className="pointer-events-none select-none"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
        }}
      >
        {/* Top Company Brand Header (Exact Vector Logo + Typography) */}
        <div
          style={{
            position: "absolute",
            top: "70px",
            left: 0,
            width: `${PAGE_W}px`,
            height: "36px",
          }}
          className="flex items-center justify-center gap-3"
        >
          {/* eslint-disable-next-html-link */}
          <img
            src="/certificate/pantharLogo.svg"
            alt="Panthar Logo"
            style={{ height: "60px", width: "auto" }}
          />
          {/* eslint-disable-next-html-link */}
          <img
            src="/certificate/pantharPvtLtd.svg"
            alt="Panthar Infohub Pvt. Ltd."
            style={{ height: "15px", width: "auto" }}
          />
        </div>

        {/* Certificate Title Block (Exact Vector Artwork: CERTIFICATE OF INTERNSHIP) */}
        {/* eslint-disable-next-html-link */}
        <img
          src="/certificate/certificate.svg"
          alt="Certificate of Internship"
          style={{
            position: "absolute",
            top: "160px",
            left: `${(PAGE_W - 586) / 2}px`,
            width: "586px",
            height: "auto",
            zIndex: 20,
          }}
        />

        {/* Presentation Line (Underneath upper-layer.svg) */}
        <p
          className="italic text-center text-[#333333] tracking-wide pointer-events-none select-none"
          style={{
            position: "absolute",
            top: "324px",
            left: 0,
            width: `${PAGE_W}px`,
            fontSize: "17.5px",
            lineHeight: "22px",
            fontFamily: FONT_PLAYFAIR,
          }}
        >
          proudly presented to
        </p>

        {/* Verification QR Code */}
        {/* eslint-disable-next-html-link */}
        <img
          src="/certificate/QRCode.png"
          alt="Verification QR Code"
          style={{
            position: "absolute",
            top: "730px",
            left: `${(PAGE_W - 74) / 2}px`,
            width: "74px",
            height: "74px",
            objectFit: "contain",
            zIndex: 20,
          }}
        />

        {/* Left Column: Authorized Signatory */}
        {hasSignature && (
          // eslint-disable-next-html-link
          <img
            src="/certificate/sign.svg"
            alt="Authorized Signature"
            style={{
              position: "absolute",
              top: "820px",
              left: "148px",
              width: "100px",
              height: "100px",
              objectFit: "contain",
            }}
          />
        )}
        {hasStamp && (
          <div
            style={{
              position: "absolute",
              top: "825px",
              left: hasSignature ? "195px" : "165px",
              zIndex: 25,
            }}
          >
            <OfficialCompanyStamp isPanther={true} />
          </div>
        )}
        <div
          style={{
            position: "absolute",
            top: "904px",
            left: "98px",
            width: "200px",
            height: "1.5px",
            background: "#222222",
          }}
        />
        <p
          className="text-center uppercase text-[#111111]"
          style={{
            position: "absolute",
            top: "916px",
            left: "48px",
            width: "300px",
            fontSize: "15px",
            letterSpacing: "0.08em",
            lineHeight: "18px",
            fontFamily: FONT_CASLON,
            fontWeight: 500,
          }}
        >
          {signeeName}
        </p>
        <p
          className="text-center font-bold text-[#333333]"
          style={{
            position: "absolute",
            top: "938px",
            left: "48px",
            width: "300px",
            fontSize: "14px",
            lineHeight: "16px",
          }}
        >
          {signeeTitle}
        </p>

  
        <img
          src="/certificate/panthar-badge.svg"
          alt="Official Panther Seal Badge"
          style={{
            position: "absolute",
            top: "852px",
            left: `${(PAGE_W - 118) / 2}px`,
            width: "118px",
            height: "118px",
            objectFit: "contain",
            zIndex: 10,
          }}
        />
      </div>

      {/* =============layer 2================= */}

      <div
        className="pointer-events-none select-none text-[#111111]"
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 40,
        }}
      >
        {/* --- DYNAMIC BLOCK 1: CANDIDATE NAME & DESCRIPTION --- */}
        {/* Candidate Recipient Name */}
        <h2
          className="text-center uppercase text-[#111111] pointer-events-auto select-text"
          style={{
            position: "absolute",
            top: "385px",
            left: 0,
            width: "100%",
            fontSize: `${nameFontSize}px`,
            letterSpacing: nameLetterSpacing,
            lineHeight: "44px",
            fontFamily: FONT_CINZEL,
          }}
        >
          {candidateName}
        </h2>

        {/* Prominent Underline Rule */}
        <div
          style={{
            position: "absolute",
            top: "438px",
            left: `${(PAGE_W - 580) / 2}px`,
            width: "580px",
            height: "1.8px",
            background: "#1a1a1a",
          }}
        />

        {/* Dynamic Commendation Paragraph (Always Rendered) */}
        <div
          className="pointer-events-auto select-text"
          style={{
            position: "absolute",
            top: "472px",
            left: `${(PAGE_W - 580) / 2}px`,
            width: "580px",
            textAlign: "center",
          }}
        >
          {isCustomDescription ? (
            (() => {
              const text = documentData.certificateDescription || "";
              const periodIndex = text.indexOf("Internship Period:");
              if (periodIndex !== -1) {
                const mainText = text.substring(0, periodIndex).trim();
                const periodText = text.substring(periodIndex).trim();
                return (
                  <>
                    <p
                      className="text-[#1a1a1a] whitespace-pre-line"
                      style={{
                        fontSize: mainText.length > 200 ? "15.5px" : "17px",
                        lineHeight: "1.35",
                        fontFamily: "Libre Baskerville, serif",
                      }}
                    >
                      {mainText}
                    </p>
                    <p
                      className="text-[#1a1a1a] mt-3.5"
                      style={{
                        fontSize: "15px",
                        letterSpacing: "0.02em",
                        fontFamily: FONT_PLAYFAIR,
                      }}
                    >
                      {periodText}
                    </p>
                  </>
                );
              }
              return (
                <p
                  className="text-[#1a1a1a] whitespace-pre-line"
                  style={{
                    fontSize: text.length > 220 ? "14.5px" : "16px",
                    lineHeight: "1.4",
                    fontFamily: "Libre Baskerville, serif",
                  }}
                >
                  {text}
                </p>
              );
            })()
          ) : (
            <>
              <p
                className="text-[#1a1a1a]"
                style={{
                  fontSize: "17px",
                  lineHeight: "1.3",
                  fontFamily: "Libre Baskerville, serif",
                }}
              >
                For Successfully Completing A {durationText} Internship As An{" "}
                <span>{role}</span> At {cleanCompanyName}.
                During {pronounPossessive} Internship,{" "}
                <span>{formattedCandidateTitle}</span> Demonstrated
                Exceptional Dedication And Commitment To {pronounPossessive} Role.
              </p>

              <p
                className="text-[#1a1a1a] mt-3.5"
                style={{
                  fontSize: "15px",
                  letterSpacing: "0.02em",
                  fontFamily: FONT_PLAYFAIR,
                }}
              >
                Internship Period:{" "}
                <span>{startDate}</span> To{" "}
                <span>{endDate}</span>.
              </p>
            </>
          )}
        </div>

        {/* --- DYNAMIC BLOCK 2: SERIAL NUMBER & DATE OF CERTIFICATION --- */}
        <div
          className="pointer-events-auto select-text text-center"
          style={{
            position: "absolute",
            top: "880px",
            left: "446px",
            width: "300px",
          }}
        >
          <p
            className="text-[16px] leading-[18px] text-[#222222]"
            style={{ fontFamily: "Libre Baskerville" }}
          >
            Serial Number {serialNo}
          </p>
          <div
            style={{
              width: "200px",
              height: "1.5px",
              background: "#222222",
              margin: "6px auto",
            }}
          />
          <p
            className="text-[16px] leading-[18px] text-[#222222]"
            style={{ fontFamily: "Libre Baskerville" }}
          >
            Date Of Certification {certDate}
          </p>
        </div>
      </div>

      {/* ================= LAYER 3 ================= */}

      <img
        src="/certificate/upper-layer.svg"
        alt="Upper Layer Texture"
        className="certificate-upper-layer pointer-events-none select-none"
        style={{
          position: "absolute",
          inset: 0,
          width: `${PAGE_W}px`,
          height: `${PAGE_H}px`,
          zIndex: 30,
          objectFit: "fill",
          opacity: 0.3,
        }}
      />
    </div>
  );
};
 