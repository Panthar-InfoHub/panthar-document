"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import {
  splitEmploymentOfferContent,
  getEmploymentOfferPageCount,
} from "@/lib/paginationHelper";

interface PantharEmploymentOfferFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharEmploymentOfferFormat: React.FC<PantharEmploymentOfferFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const candidateName = documentData.candidateName?.trim() || "Nandini Sahu";
  const candidateAddress = documentData.candidateAddress?.trim() || "";
  const role = documentData.role?.trim() || "Web Developer Intern";
  const issueDate = documentData.issueDate?.trim() || "15th September 2026";
  const docNumber = documentData.docNumber?.trim() || "PTHUB-27042612";
  const joiningDate = documentData.joiningDate?.trim() || "15th September 2026";
  const reportingTo = documentData.reportingTo?.trim() || "Pulkit Shukla";
  const reportingRole = reportingTo.toLowerCase().includes("developer")
    ? reportingTo
    : `${reportingTo}, Full stack Developer`;
  const workLocation = documentData.workLocation?.trim() || "On-site";
  const duration = documentData.probationPeriod?.trim() || "3 Month";
  const employmentType =
    documentData.employmentType?.trim() ||
    (role.toLowerCase().includes("intern") ? "Intern" : "Full Time");
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const signeeName = companyConfig?.signeeName?.trim() || "Abhay Namdev";
  const signeeTitle = companyConfig?.signeeTitle?.trim() || "Founder & CEO";
  const companyName =
    companyConfig?.companyName?.trim() ||
    (isPanther ? "Panthar InfoHub Pvt. Ltd." : "KavachX Pvt. Ltd.");

  // Extract first name for salutation
  const firstName = candidateName.split(" ")[0] || "Nandini";

  // Determine Stipend display string (e.g. 3000/-)
  const stipendText =
    documentData.stipendMonthly && documentData.stipendMonthly > 0
      ? `${documentData.stipendMonthly}/-`
      : documentData.annualCtc && documentData.annualCtc > 0
      ? `${Math.round(documentData.annualCtc / 12)}/-`
      : "3000/-";

  // Dynamic Terms of Appointment (Ordered exactly as in Figma)
  const defaultAppointmentTerms = [
    `• Position: ${role}`,
    `• Reporting Manager: ${reportingTo}`,
    `• Date of Joining: ${joiningDate}`,
    `• Work Location: ${workLocation}`,
    `• Employment Type: ${employmentType}`,
    `• Extended Duration:- ${duration}`,
    `• Stipend: ${stipendText}`,
    `• Working Hours: 10:00 AM – 7:00 PM, Monday to Saturday`,
  ];

  const appointmentTerms =
    documentData.appointmentTerms && documentData.appointmentTerms.length > 0
      ? documentData.appointmentTerms
      : defaultAppointmentTerms;

  // Dynamic Terms & Conditions (Matching Figma)
  const defaultConditions = [
    "• You are required to maintain the confidentiality of all company data and information.",
    "• Sharing or distributing any company-related data with external parties is strictly prohibited.",
    "• Any breach of confidentiality will result in immediate termination and may lead to legal consequences.",
    "• Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.",
    "• Any misconduct or violation of these terms will be taken seriously.",
  ];

  const isOldGenericClauses =
    documentData.customClauses &&
    documentData.customClauses.some(
      (c) =>
        c.toLowerCase().includes("kavachx") ||
        c.toLowerCase().includes("provident fund") ||
        c.toLowerCase().includes("appointment terms:") ||
        c.toLowerCase().includes("confidentiality charter:") ||
        c.toLowerCase().includes("notice period & separation:") ||
        c.toLowerCase().includes("offer of employment:")
    );

  const conditions =
    documentData.customClauses &&
    documentData.customClauses.length > 0 &&
    !isOldGenericClauses
      ? documentData.customClauses
      : defaultConditions;

  const isBlankMode = documentData.employmentContentMode === "blank";

  // Helper to render formatted text with bold, italics, bullets, indents, and newlines
  const renderFormattedText = (rawText: string) => {
    const lines = rawText.split("\n");
    return lines.map((line, lineIdx) => {
      // Split tokens matching **bold**, <b>bold</b>, *italic*, <i>italic</i>
      const parts = line.split(/(\*\*.*?\*\*|<b>.*?<\/b>|\*.*?\*|<i>.*?<\/i>)/g);
      return (
        <span key={lineIdx} className="block min-h-[1.5em]">
          {parts.map((part, partIdx) => {
            if (part.startsWith("**") && part.endsWith("**") && part.length >= 4) {
              return (
                <strong key={partIdx} className="font-bold text-black">
                  {part.slice(2, -2)}
                </strong>
              );
            }
            if (part.startsWith("<b>") && part.endsWith("</b>") && part.length >= 7) {
              return (
                <strong key={partIdx} className="font-bold text-black">
                  {part.slice(3, -4)}
                </strong>
              );
            }
            if (part.startsWith("*") && part.endsWith("*") && part.length >= 2) {
              return (
                <em key={partIdx} className="italic text-black">
                  {part.slice(1, -1)}
                </em>
              );
            }
            if (part.startsWith("<i>") && part.endsWith("</i>") && part.length >= 7) {
              return (
                <em key={partIdx} className="italic text-black">
                  {part.slice(3, -4)}
                </em>
              );
            }
            return part;
          })}
        </span>
      );
    });
  };

  // Stamp image details
  const stampImgSrc = isPanther ? "/panther/pantherStamp.png" : "/kavachX/kavachxStamp.png";
  const stampWidth = isPanther ? 100 : 154;
  const stampHeight = isPanther ? 76 : 55;

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  const hasSignOff = hasSignature || hasStamp;

  const hasExplicitSealPlaceholder = Boolean(
    documentData.customBodyContent && /company\s*seal/i.test(documentData.customBodyContent)
  );

  const injectStampIntoHtml = (html: string) => {
    if (!hasStamp || !/company\s*seal/i.test(html)) {
      return html;
    }
    return html.replace(
      /company\s*seal/i,
      `<span style="position: relative; display: inline-block;">Company Seal<span style="position: absolute; top: -38px; left: 16px; z-index: 25; pointer-events: none; display: inline-block;"><img src="${stampImgSrc}" width="${stampWidth}" height="${stampHeight}" style="width: ${stampWidth}px; height: ${stampHeight}px; max-width: none; display: block;" alt="Official Company Stamp" /></span></span>`
    );
  };

  // Dynamic font size selected by the user (defaults to 11px)
  const activeFontSize = documentData.customFontSize
    ? typeof documentData.customFontSize === "number"
      ? `${documentData.customFontSize}px`
      : documentData.customFontSize
    : "11px";

  // Reusable page wrapper using DocumentPageShell for 100% letterhead parity
  const OfferPage = ({
    children,
    pageNumber,
  }: {
    children: React.ReactNode;
    pageNumber: number;
  }) => (
    <DocumentPageShell
      companyConfig={companyConfig}
      pageNumber={pageNumber}
      totalPages={isStructuredTwoPages ? 2 : blankPages.length}
      contentClassName={
        isBlankMode
          ? "px-[39px] pt-[16px] pb-[16px] flex flex-col justify-start text-left select-text"
          : "px-[39px] pt-[16px] pb-[16px] flex-1 flex flex-col justify-between"
      }
      contentStyle={{
        fontFamily: FONT_INTER,
        fontSize: isBlankMode ? activeFontSize : "9px",
        fontWeight: 400,
        letterSpacing: "0.005em",
        lineHeight: isBlankMode ? 1.38 : 1.42,
        color: "#000000",
      }}
    >
      {children}
    </DocumentPageShell>
  );

  // Sign-off and official stamp block
  const renderSignOffBlock = (isCompact = false) => (
    <div className={`pt-[4px] relative ${isCompact ? "text-[9px]" : "text-[11px]"}`}>
      <p className="leading-snug">Yours sincerely,</p>
      <div className="h-[28px] relative">
        {hasSignature && (
          // eslint-disable-next-html-link
          <img
            src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
            alt="Authorized Signature"
            className="h-10 object-contain absolute -top-4 left-0 pointer-events-none select-none z-10"
          />
        )}
        {hasStamp && !hasExplicitSealPlaceholder && (
          <div className={`absolute -top-3 ${hasSignature ? "left-12" : "left-8"} pointer-events-none select-none z-20`}>
            <OfficialCompanyStamp isPanther={isPanther} />
          </div>
        )}
      </div>
      <div className={`w-[125px] h-[1px] bg-black mb-1.5`} />
      <div className="space-y-[1px]">
        <p className={`font-bold text-black leading-snug ${isCompact ? "text-[9px]" : "text-[11px]"}`}>
          {signeeName}
        </p>
        <p className={`text-black leading-snug ${isCompact ? "text-[9px]" : "text-[10.5px]"}`}>
          {signeeTitle}
        </p>
        <p className={`text-black leading-snug ${isCompact ? "text-[9px]" : "text-[10.5px]"}`}>
          {companyName}
        </p>
      </div>
    </div>
  );

  // Calculate pages for Blank Mode with exact font size
  const blankPages = isBlankMode
    ? splitEmploymentOfferContent(
        documentData.customBodyContent || "",
        Number(documentData.customFontSize) || 11,
        { hasSignature, hasStamp },
        isPanther
      )
    : [""];

  // Calculate whether Structured Mode needs 2 pages
  const isStructuredTwoPages =
    !isBlankMode &&
    getEmploymentOfferPageCount(
      "structured",
      undefined,
      appointmentTerms.length,
      conditions.length,
      documentData.additionalNotes
    ) === 2;

  // Render Blank Mode (Write from Scratch)
  // When writing manually, dynamic multi-page chunker creates Page 1, Page 2, Page 3... up to Page N!
  if (isBlankMode) {
    return (
      <div className="flex flex-col items-center">
        {blankPages.map((pageHtml, idx) => {
          const pageNum = idx + 1;
          const isLast = idx === blankPages.length - 1;

          return (
            <OfferPage key={pageNum} pageNumber={pageNum}>
              <div className="w-full flex-1 flex flex-col justify-between relative">
                {pageHtml?.trim() ? (
                  /<[a-z][\s\S]*>/i.test(pageHtml) ? (
                    <div
                      className="tiptap-rendered-content text-left text-black"
                      style={{
                        fontSize: activeFontSize,
                        lineHeight: 1.38,
                        fontFamily: FONT_INTER,
                      }}
                      dangerouslySetInnerHTML={{
                        __html: injectStampIntoHtml(pageHtml),
                      }}
                    />
                  ) : (
                    <div
                      className="text-left whitespace-pre-wrap text-black"
                      style={{
                        fontSize: activeFontSize,
                        lineHeight: 1.5,
                        tabSize: 4,
                        fontFamily: FONT_INTER,
                      }}
                    >
                      {renderFormattedText(pageHtml)}
                    </div>
                  )
                ) : null}

                {/* 1. Complete sign-off unit (Yours sincerely + sign + line + name + title + company) ONLY renders when hasSignature is TRUE */}
                {isLast && hasSignature && (
                  <div className="mt-auto pt-3 pb-1 select-none">
                    {renderSignOffBlock(false)}
                  </div>
                )}

                {/* 2. Standalone Stamp when Signature is OFF but Stamp is ON */}
                {isLast && !hasSignature && hasStamp && !hasExplicitSealPlaceholder && (
                  <div className="mt-auto pt-3 pb-2 flex justify-start select-none">
                    <div className="relative pointer-events-none select-none z-20">
                      <OfficialCompanyStamp isPanther={isPanther} />
                    </div>
                  </div>
                )}
              </div>
            </OfferPage>
          );
        })}
      </div>
    );
  }

  // Render Structured Mode
  if (isStructuredTwoPages) {
    return (
      <div className="flex flex-col items-center">
        {/* ================= STRUCTURED PAGE 1 ================= */}
        <OfferPage pageNumber={1}>
          <div className="flex-1 flex flex-col justify-between max-w-[543px] w-full py-1">
            <div className="space-y-[7.5px]">
              {/* Top Sub-header (Only for Panther, omitted for KavachX) */}
              {isPanther && (
                <div className="space-y-[1px]">
                  <p className="font-bold text-[9px] text-black">{companyName}</p>
                  <p className="text-black text-[9px]">
                    Office no. 7, Janki Tower, Kopri, Thane (east) Maharashtra. | +91-6393957916 | pantharinfohub.com
                  </p>
                </div>
              )}

              {/* Recipient Details Block */}
              <div className="space-y-[1px] pt-[1px]">
                <p className="leading-tight">Date: {issueDate}</p>
                <p className="leading-tight">Ref No.: {docNumber}</p>
                <p className="leading-tight">{candidateName}</p>
                {candidateAddress && (
                  <p className="leading-tight whitespace-pre-line">{candidateAddress}</p>
                )}
                <p className="leading-tight pt-[1px]">
                  Subject: Offer of Employment – {role}
                </p>
              </div>

              {/* Salutation */}
              <p className="leading-tight pt-[1px]">Dear {firstName},</p>

              {/* Opening Paragraph */}
              <p className="text-justify leading-[1.42]">
                We are pleased to offer you employment with {companyName} (&ldquo;the Company&rdquo;) for the position of {role.includes("Intern") ? role.replace("Intern", "").trim() + " Intern" : role}, reporting to {reportingRole}. We were impressed with your background and skills, and we believe you will be a valuable addition to our team.
              </p>

              {/* Terms of Appointment */}
              <div className="space-y-[1px] pt-[1px]">
                <p className="font-bold text-[9px] text-black">Terms of Appointment</p>
                <ul className="space-y-[0.5px] pl-[2px]">
                  {appointmentTerms.map((term, idx) => (
                    <li key={idx} className="leading-tight">
                      {term.trim().startsWith("•") ? term.trim() : `• ${term.trim()}`}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </OfferPage>

        {/* ================= STRUCTURED PAGE 2 ================= */}
        <OfferPage pageNumber={2}>
          <div className="flex-1 flex flex-col justify-between max-w-[543px]">
            <div className="space-y-[7.5px]">
              {/* Header line for Page 2 */}
              <div className="space-y-[1px] pb-1 border-b border-black/10">
                <p className="font-bold text-[9px] text-black">{companyName} — Offer of Employment</p>
                <p className="text-black text-[8.5px]">Candidate: {candidateName} | Ref No.: {docNumber}</p>
              </div>

              {/* Terms & Conditions */}
              <div className="space-y-[1px] pt-[1px]">
                <p className="font-bold text-[9px] text-black">Terms & Conditions</p>
                <ul className="space-y-[0.5px] pl-[2px]">
                  {conditions.map((clause, idx) => (
                    <li key={idx} className="leading-tight">
                      {clause.trim().startsWith("•") ? clause.trim() : `• ${clause.trim()}`}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Optional Additional Custom Note (if provided) */}
              {documentData.additionalNotes && documentData.additionalNotes.trim() && (
                <p className="text-justify leading-[1.42] pt-[1px]">
                  {documentData.additionalNotes.trim()}
                </p>
              )}

              {/* Acceptance Request */}
              <p className="text-justify leading-[1.42] pt-[1px]">
                We request you to confirm your acceptance of these terms by replying to the attached email both signing and returning a copy of this letter.
              </p>

              {/* Congratulations Closing */}
              <p className="text-justify leading-[1.42]">
                Once again, congratulations on your selection! We are confident that this internship will be a stepping stone for your professional journey, and we are excited to work with you.
              </p>
            </div>

            {/* Sign-Off & Official Stamp Block on Page 2 */}
            {renderSignOffBlock(true)}
          </div>
        </OfferPage>
      </div>
    );
  }

  // Single-page structured fallback
  return (
    <div className="flex flex-col items-center">
      <OfferPage pageNumber={1}>
        <div className="flex-1 flex flex-col justify-between max-w-[543px] w-full py-1">
          <div className="space-y-[7.5px]">
            {/* Top Sub-header (Only for Panther, omitted for KavachX) */}
            {isPanther && (
              <div className="space-y-[1px]">
                <p className="font-bold text-[9px] text-black">{companyName}</p>
                <p className="text-black text-[9px]">
                  Office no. 7, Janki Tower, Kopri, Thane (east) Maharashtra. | +91-6393957916 | pantharinfohub.com
                </p>
              </div>
            )}

            {/* Recipient Details Block */}
            <div className="space-y-[1px] pt-[1px]">
              <p className="leading-tight">Date: {issueDate}</p>
              <p className="leading-tight">Ref No.: {docNumber}</p>
              <p className="leading-tight">{candidateName}</p>
              {candidateAddress && (
                <p className="leading-tight whitespace-pre-line">{candidateAddress}</p>
              )}
              <p className="leading-tight pt-[1px]">
                Subject: Offer of Employment – {role}
              </p>
            </div>

            {/* Salutation */}
            <p className="leading-tight pt-[1px]">Dear {firstName},</p>

            {/* Opening Paragraph */}
            <p className="text-justify leading-[1.42]">
              We are pleased to offer you employment with {companyName} (&ldquo;the Company&rdquo;) for the position of {role.includes("Intern") ? role.replace("Intern", "").trim() + " Intern" : role}, reporting to {reportingRole}. We were impressed with your background and skills, and we believe you will be a valuable addition to our team.
            </p>

            {/* Terms of Appointment */}
            <div className="space-y-[1px] pt-[1px]">
              <p className="font-bold text-[9px] text-black">Terms of Appointment</p>
              <ul className="space-y-[0.5px] pl-[2px]">
                {appointmentTerms.map((term, idx) => (
                  <li key={idx} className="leading-tight">
                    {term.trim().startsWith("•") ? term.trim() : `• ${term.trim()}`}
                  </li>
                ))}
              </ul>
            </div>

            {/* Terms & Conditions */}
            <div className="space-y-[1px] pt-[1px]">
              <p className="font-bold text-[9px] text-black">Terms & Conditions</p>
              <ul className="space-y-[0.5px] pl-[2px]">
                {conditions.map((clause, idx) => (
                  <li key={idx} className="leading-tight">
                    {clause.trim().startsWith("•") ? clause.trim() : `• ${clause.trim()}`}
                  </li>
                ))}
              </ul>
            </div>

            {/* Optional Additional Custom Note */}
            {documentData.additionalNotes && documentData.additionalNotes.trim() && (
              <p className="text-justify leading-[1.42] pt-[1px]">
                {documentData.additionalNotes.trim()}
              </p>
            )}

            {/* Acceptance Request */}
            <p className="text-justify leading-[1.42] pt-[1px]">
              We request you to confirm your acceptance of these terms by replying to the attached email both signing and returning a copy of this letter.
            </p>

            {/* Congratulations Closing */}
            <p className="text-justify leading-[1.42]">
              Once again, congratulations on your selection! We are confident that this internship will be a stepping stone for your professional journey, and we are excited to work with you.
            </p>
          </div>

          {/* Sign-Off & Official Stamp Block placed naturally above the footer */}
          {renderSignOffBlock(true)}
        </div>
      </OfferPage>
    </div>
  );
};
