"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharInternshipOfferFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharInternshipOfferFormat: React.FC<PantharInternshipOfferFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const candidateName = documentData.candidateName?.trim() || "Pavitra Gupta";
  const role = documentData.role?.trim() || "AI/ML Developer";
  const issueDate = documentData.issueDate?.trim() || "19th December 2025";
  const joiningDate = documentData.joiningDate?.trim() || "1st December 2025";
  const internshipDuration =
    documentData.probationPeriod?.trim() || "3 months";
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const signeeName = companyConfig?.signeeName?.trim() || "Abhay Namdev";
  const signeeTitle = companyConfig?.signeeTitle?.trim() || "Founder & CEO";
  const companyName =
    companyConfig?.companyName?.trim() ||
    (isPanther ? "Panthar InfoHub Pvt. Ltd." : "KavachX Pvt. Ltd.");

  // Dynamic compensation mode resolution:
  const compType =
    documentData.compensationType ||
    (documentData.taRatePerDay && Number(documentData.taRatePerDay) > 0
      ? "ta"
      : documentData.stipendMonthly && Number(documentData.stipendMonthly) > 0
      ? "stipend"
      : "unpaid");

  const taAmount = documentData.taRatePerDay ? `${documentData.taRatePerDay}` : "150";
  const stipendAmount = documentData.stipendMonthly
    ? documentData.stipendMonthly.toLocaleString("en-IN")
    : "8,000";

  const renderCompensationText = () => {
    if (documentData.compensationCustomText?.trim()) {
      return documentData.compensationCustomText.trim();
    }
    switch (compType) {
      case "ta":
        return `The first three months of your internship will be on a Travel Allowance (TA) basis. A travel allowance of ₹${taAmount} per day will be provided.`;
      case "stipend":
        return `During your internship, you will receive a monthly stipend of ₹${stipendAmount}/- per month.`;
      case "unpaid":
      default:
        return `The first ${internshipDuration} of your internship will be unpaid.`;
    }
  };

  const isBlankMode = documentData.employmentContentMode === "blank";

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

  if (isBlankMode) {
    const rawContent = documentData.customBodyContent || "";
    const pages = splitEmploymentOfferContent(
      rawContent,
      Number(documentData.customFontSize) || 11,
      { hasSignature, hasStamp },
      isPanther
    );

    return (
      <div className="flex flex-col items-center">
        {pages.map((pageHtml, idx) => {
          const pageNum = idx + 1;
          const isLast = idx === pages.length - 1;

          return (
            <DocumentPageShell
              key={pageNum}
              pageNumber={pageNum}
              totalPages={pages.length}
              companyConfig={companyConfig}
              contentClassName="px-[39px] pt-[16px] pb-[16px] flex flex-col justify-start text-left select-text [&_strong]:font-bold [&_b]:font-bold [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_h4]:font-bold"
              contentStyle={{
                fontFamily: FONT_INTER,
                fontSize: `${documentData.customFontSize || 11}px`,
                fontWeight: 400,
                letterSpacing: "0.015em",
                lineHeight: 1.38,
                color: "#000000",
              }}
            >
              <div className="w-full flex-1 flex flex-col justify-between relative">
                <div
                  className="tiptap-rendered-content max-w-none text-black leading-[1.38]"
                  dangerouslySetInnerHTML={{ __html: injectStampIntoHtml(pageHtml) }}
                />

                {/* 1. Complete sign-off unit ONLY renders when hasSignature is TRUE */}
                {isLast && hasSignature && (
                  <div className="mt-auto pt-3 pb-1 select-none">
                    <div className="pt-[4px] relative text-[11px]">
                      <p className="leading-snug">Yours sincerely,</p>
                      <div className="h-[28px] relative">
                        {/* eslint-disable-next-html-link */}
                        <img
                          src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                          alt="Authorized Signature"
                          className="h-10 object-contain absolute -top-4 left-0 pointer-events-none select-none z-10"
                        />
                        {hasStamp && !hasExplicitSealPlaceholder && (
                          <div className="absolute -top-3 left-12 pointer-events-none select-none z-20">
                            <OfficialCompanyStamp isPanther={isPanther} />
                          </div>
                        )}
                      </div>
                      <div className="w-[125px] h-[1px] bg-black mb-1.5" />
                      <div className="space-y-[1px]">
                        <p className="font-bold text-black leading-snug text-[11px]">{signeeName}</p>
                        <p className="text-black leading-snug text-[10.5px]">{signeeTitle}</p>
                        <p className="text-black leading-snug text-[10.5px]">{companyName}</p>
                      </div>
                    </div>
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
            </DocumentPageShell>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <DocumentPageShell
        pageNumber={1}
        totalPages={1}
        companyConfig={companyConfig}
        contentClassName="px-[39px] pt-[4px] pb-[6px] flex flex-col justify-between text-left select-text [&_.font-bold]:text-[11.5px] [&_strong]:text-[11.5px] [&_strong]:font-bold [&_b]:text-[11.5px] [&_b]:font-bold"
        contentStyle={{
          fontFamily: FONT_INTER,
          fontSize: "10px",
          fontWeight: 400,
          letterSpacing: "0.015em",
          lineHeight: 1.45,
          color: "#000000",
        }}
      >
        <div className="space-y-[8px] max-w-[517px]">
          {/* Top Date (Right-aligned, matching Figma) */}
          <div className="text-right">
            <span className="font-semibold text-black">Date: {issueDate}</span>
          </div>

          {/* Subject Line */}
          <div>
            <p className="font-bold text-[11.5px] text-black">
              Subject: Congratulations and Internship Joining Confirmation
            </p>
          </div>

          {/* Salutation & Congratulations Heading */}
          <div className="space-y-[2px]">
            <p className="text-black">Dear {candidateName},</p>
            <p className="font-bold text-[11.5px] text-black">Congratulations!</p>
          </div>

          {/* Opening Paragraph */}
          <p className="text-justify leading-[1.45]">
            We are thrilled to welcome you as an Intern at {companyName}. Your
            enthusiasm and skills have impressed us, and we look forward to your
            valuable contributions during your internship.
          </p>

          {/* Schedule Line & Terms Transition */}
          <div className="space-y-[3px]">
            <p>Your internship is scheduled to begin on {joiningDate}.</p>
            <p>Please find below the terms and conditions of your internship:</p>
          </div>

          {/* Terms & Conditions List */}
          <div className="space-y-[5px] pl-[1px]">
            {/* 1. Internship Period */}
            <div>
              <p className="font-bold text-[11.5px] text-black">
                1. Internship Period:
              </p>
              <p className="pl-4">
                • The duration of your internship is {internshipDuration}, starting from{" "}
                {joiningDate}.
              </p>
            </div>

            {/* 2. Role */}
            <div>
              <p className="font-bold text-[11.5px] text-black inline">
                2. Role:{" "}
              </p>
              <span className="text-black">{role}</span>
            </div>

            {/* 3. Compensation (Dynamic) */}
            <div>
              <p className="font-bold text-[11.5px] text-black">
                3. Compensation:
              </p>
              <p className="pl-4">• {renderCompensationText()}</p>
            </div>

            {/* 4. Confidentiality */}
            <div>
              <p className="font-bold text-[11.5px] text-black">
                4. Confidentiality:
              </p>
              <div className="pl-4 space-y-[1px]">
                <p>• You are required to maintain the confidentiality of all company data and information.</p>
                <p>• Sharing or distributing any company-related data with external parties is strictly prohibited.</p>
                <p>• Any breach of confidentiality will result in immediate termination and may lead to legal consequences.</p>
              </div>
            </div>

            {/* 5. Professional Conduct */}
            <div>
              <p className="font-bold text-[11.5px] text-black">
                5. Professional Conduct:
              </p>
              <div className="pl-4 space-y-[1px]">
                <p>• Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.</p>
                <p>• Any misconduct or violation of these terms will be taken seriously.</p>
              </div>
            </div>
          </div>

          {/* Acceptance & Final Congratulations */}
          <div className="space-y-[4px]">
            <p className="text-justify leading-[1.45]">
              We request you to confirm your acceptance of these terms by replying to the attached email both signing and returning a copy of this letter.
            </p>
            <p className="text-justify leading-[1.45]">
              Once again, congratulations on your selection! We are confident that this internship will be a stepping stone for your professional journey, and we are excited to work with you.
            </p>
          </div>

          {/* Sign-Off Block */}
          <div className="pt-[4px] space-y-[2px] relative">
            <p className="leading-snug">Best regards,</p>
            <div className="pt-[14px] space-y-[1px] relative">
              {hasSignature && (
                // eslint-disable-next-html-link
                <img
                  src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                  alt="Authorized Signature"
                  className="h-9 object-contain absolute -top-5 left-0 pointer-events-none select-none z-10"
                />
              )}
              {hasStamp && (
                <div className={`absolute -top-6 ${hasSignature ? "left-28" : "left-16"} pointer-events-none select-none z-20`}>
                  <OfficialCompanyStamp isPanther={isPanther} />
                </div>
              )}
              <p className="font-bold text-[11.5px] text-black leading-snug">{signeeName}</p>
              <p className="text-black leading-snug">{signeeTitle}</p>
              <p className="text-black leading-snug">{companyName}</p>
            </div>
          </div>
        </div>
      </DocumentPageShell>
    </div>
  );
};
