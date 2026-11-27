"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharOfferLetterFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharOfferLetterFormat: React.FC<PantharOfferLetterFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const candidateName = documentData.candidateName?.trim() || "Gagan Deep Singh";
  const candidateAddress =
    documentData.candidateAddress?.trim() ||
    "41/G,Tapariyan,Hansari\nJhansi, Uttar Pradesh, 284135";
  const role = documentData.role?.trim() || "Full Stack Developer";
  const joiningDate = documentData.joiningDate?.trim() || "20 November 2024";
  const reportingTo = documentData.reportingTo?.trim() || "Abhay Namdev";
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const signeeName = companyConfig.signeeName?.trim() || "Abhay Namdev";
  const signeeTitle = companyConfig.signeeTitle?.trim() || "Founder & CEO";
  const companyName =
    companyConfig.companyName?.trim() ||
    (isPanther ? "Panthar InfoHub Pvt. Ltd." : "KavachX Pvt. Ltd.");

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  // Extract first name for salutation
  const firstName = candidateName.split(" ")[0] || "Gagan";

  const isBlankMode = documentData.employmentContentMode === "blank";

  if (isBlankMode) {
    const rawContent = documentData.customBodyContent || "";
    const pages = splitEmploymentOfferContent(
      rawContent,
      Number(documentData.customFontSize) || 11,
      false,
      isPanther
    );

    return (
      <div className="flex flex-col items-center">
        {pages.map((pageHtml, idx) => {
          const pageNum = idx + 1;
          const isLast = pageNum === pages.length;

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
              <div className="flex-1 flex flex-col justify-start">
                <div
                  className="tiptap-rendered-content max-w-none text-black leading-[1.38]"
                  dangerouslySetInnerHTML={{ __html: pageHtml }}
                />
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
        contentClassName="px-[39px] pt-[16px] pb-[16px] flex flex-col justify-between text-left select-text [&_.font-bold]:text-[12px] [&_strong]:text-[12px] [&_strong]:font-bold [&_.font-semibold]:text-[12px] [&_.font-semibold]:font-bold"
        contentStyle={{
          fontFamily: FONT_INTER,
          fontSize: "11px",
          fontWeight: 400,
          letterSpacing: "0.015em",
          lineHeight: 1.5,
          color: "#000000",
        }}
      >
        <div className="space-y-[14px] max-w-[517px]">
          {/* Recipient Details Block */}
          <div className="space-y-[2px]">
            <p className="leading-snug">To,</p>
            <p className="font-semibold text-black leading-snug">{candidateName}</p>
            <div className="text-black whitespace-pre-line leading-snug">
              {candidateAddress}
            </div>
          </div>

          {/* Subject Line */}
          <p className="font-bold text-[12px] text-black pt-[2px]">
            Subject: Offer Letter for the Position of {role}
          </p>

          {/* Salutation */}
          <p className="leading-snug">Dear {firstName},</p>

          {/* Paragraph 1: Role Offer */}
          <p className="leading-[1.5]">
            We are pleased to offer you the position of {role} at {companyName}. We are excited to welcome you to our team and look forward to your valuable contributions to the organization.
          </p>

          {/* Paragraph 2: Joining Date & Reporting */}
          <p className="leading-[1.5]">
            Your joining date is scheduled for {joiningDate}. You will report to {reportingTo} at our office. Please ensure that you bring the required documents for verification as per the company&apos;s policies.
          </p>

          {/* Paragraph 3: Terms in final appointment letter & acceptance */}
          <p className="leading-[1.5]">
            The terms of your employment, including salary, benefits, and other employment policies, will be detailed in your final appointment letter upon joining. Kindly sign and return this letter as an acceptance of the offer.
          </p>

          {/* Paragraph 4: Value Contribution & HR Department */}
          <p className="leading-[1.5]">
            We believe your skills and experience will be an asset to {companyName} and are confident that you will find your journey with us rewarding. Should you have any questions or require further information before joining, please feel free to reach out to the HR department.
          </p>

          {/* Paragraph 5: Confirmation statement */}
          <p className="leading-[1.5]">
            We look forward to your confirmation and are excited to work with you.
          </p>

          {/* Sign-Off Block */}
          <div className="pt-[6px] space-y-[2px] relative">
            <p className="leading-snug">Best Regards,</p>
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
              <p className="font-semibold text-black leading-snug">{signeeName}</p>
              <p className="text-black leading-snug">{signeeTitle}</p>
              <p className="text-black leading-snug">{companyName}</p>
            </div>
          </div>
        </div>
      </DocumentPageShell>
    </div>
  );
};
