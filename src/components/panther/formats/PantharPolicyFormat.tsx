"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharPolicyFormatProps {
  documentData: DocumentData;
  companyConfig?: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharPolicyFormat: React.FC<PantharPolicyFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const candidateName = documentData.candidateName?.trim() || "Employee";
  const signeeName = companyConfig?.signeeName?.trim() || "Abhay Namdev";
  const signeeTitle = companyConfig?.signeeTitle?.trim() || "Founder & CEO";
  const companyName =
    companyConfig?.companyName?.trim() ||
    (isPanther ? "Panthar InfoHub Pvt. Ltd." : "KavachX Pvt. Ltd.");

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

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
              companyConfig={companyConfig}
              pageNumber={pageNum}
              totalPages={pages.length}
              contentClassName="px-[39px] pt-[16px] pb-[16px] flex flex-col justify-start text-left select-text"
              contentStyle={{
                fontFamily: FONT_INTER,
                fontSize: `${documentData.customFontSize || 11}px`,
                lineHeight: 1.38,
                color: "#000000",
              }}
            >
              <div className="w-full flex-1 flex flex-col justify-start overflow-hidden">
                <div
                  className="tiptap-rendered-content max-w-none text-black leading-[1.38]"
                  dangerouslySetInnerHTML={{ __html: pageHtml }}
                />
              </div>

              {/* 1. Complete sign-off unit ONLY renders when hasSignature is TRUE */}
              {isLast && hasSignature && (
                <div className="mt-auto pt-4 flex justify-between items-end">
                  <div className="text-xs">
                    <p className="font-semibold text-neutral-800">For {companyName}</p>
                    <div className="h-12 flex items-center relative">
                      {/* eslint-disable-next-html-link */}
                      <img
                        src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                        alt="Authorized Signature"
                        className="h-9 object-contain pointer-events-none select-none z-10"
                      />
                      {hasStamp && (
                        <div className="absolute -top-1 left-24 pointer-events-none select-none z-20">
                          <OfficialCompanyStamp isPanther={isPanther} />
                        </div>
                      )}
                    </div>
                    <p className="font-bold text-neutral-900 mt-1">{signeeName}</p>
                    <p className="text-neutral-500 text-[10px]">{signeeTitle}</p>
                  </div>
                </div>
              )}

              {/* 2. Standalone Stamp when Signature is OFF but Stamp is ON */}
              {isLast && !hasSignature && hasStamp && (
                <div className="mt-auto pt-3 pb-2 flex justify-start select-none">
                  <div className="relative pointer-events-none select-none z-20">
                    <OfficialCompanyStamp isPanther={isPanther} />
                  </div>
                </div>
              )}
            </DocumentPageShell>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      <DocumentPageShell
        companyConfig={companyConfig}
        pageNumber={1}
        totalPages={1}
        contentClassName="px-[39px] pt-[16px] pb-[16px] flex flex-col justify-between text-left select-text"
        contentStyle={{ fontFamily: FONT_INTER, fontSize: "11px", lineHeight: 1.38 }}
      >
        <div className="space-y-4">
          <div className="border-b border-black pb-2">
            <h1 className="text-base font-bold text-black uppercase tracking-wide">
              Company Policy & Guidelines
            </h1>
            <p className="text-[10px] text-neutral-600 mt-0.5">
              Effective Date: {documentData.issueDate || new Date().toISOString().split("T")[0]}
            </p>
          </div>

          <div className="space-y-3 text-xs leading-relaxed text-neutral-800">
            <p>
              This document outlines the standard operational policies, professional code of conduct, and compliance guidelines governing all personnel associated with <strong>{companyName}</strong>.
            </p>
            <h2 className="font-semibold text-black uppercase text-[11px] pt-2">
              1. Professional Conduct & Work Ethics
            </h2>
            <p>
              All members and contractors are expected to uphold the highest standards of integrity, transparency, and accountability in their daily activities and communications.
            </p>
            <h2 className="font-semibold text-black uppercase text-[11px] pt-2">
              2. Data Privacy & Confidentiality
            </h2>
            <p>
              Proprietary data, source code, client information, and internal communications must be treated with strict confidentiality in accordance with company security standards.
            </p>
          </div>
        </div>

        <div className="pt-6 flex justify-between items-end border-t border-neutral-200 mt-4">
          <div className="text-xs">
            <p className="font-semibold text-neutral-800">Authorized Signatory</p>
            <div className="h-10 flex items-center relative">
              {hasSignature && (
                // eslint-disable-next-html-link
                <img
                  src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                  alt="Authorized Signature"
                  className="h-9 object-contain pointer-events-none select-none z-10"
                />
              )}
              {hasStamp && (
                <div className={hasSignature ? "absolute -top-2 left-24 pointer-events-none select-none z-20" : "pointer-events-none select-none z-20"}>
                  <OfficialCompanyStamp isPanther={isPanther} />
                </div>
              )}
            </div>
            <p className="font-bold text-neutral-900 mt-1">{signeeName}</p>
            <p className="text-neutral-500 text-[10px]">{signeeTitle}</p>
          </div>
          <div className="text-xs text-right">
            <p className="font-semibold text-neutral-800">Acknowledged By</p>
            <p className="font-medium text-neutral-700 mt-10">{candidateName}</p>
          </div>
        </div>
      </DocumentPageShell>
    </div>
  );
};
