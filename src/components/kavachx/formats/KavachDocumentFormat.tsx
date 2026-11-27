"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DOCUMENT_TEMPLATES } from "@/lib/templates";
import { KavachLetterhead } from "@/components/kavachx/letterhead/KavachLetterhead";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { PantherLetterhead } from "@/components/panther/letterhead/PantherLetterhead";

interface KavachDocumentFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

export const KavachDocumentFormat: React.FC<KavachDocumentFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const templateInfo = DOCUMENT_TEMPLATES[documentData.type];
  const isPanther =
    companyConfig.letterheadStyle === "panther" ||
    companyConfig.companyName.toLowerCase().includes("panthar");

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  // Helper for formatting currency
  const formatCurrency = (val?: number) => {
    if (val === undefined || val === null) return "₹ 0";
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const annualCtc = documentData.annualCtc || 0;
  const monthlyGross = Math.round(annualCtc / 12);
  const basicMonthly = Math.round(monthlyGross * 0.5);
  const hraMonthly = Math.round(basicMonthly * 0.4);
  const pfMonthly = Math.min(Math.round(basicMonthly * 0.12), 1800);
  const specialAllowanceMonthly = Math.max(0, monthlyGross - (basicMonthly + hraMonthly));

  const hasClauses = Boolean(documentData.customClauses && documentData.customClauses.length > 0);
  const isMultiPage =
    documentData.type === "EMPLOYMENT_OFFER" ||
    documentData.type === "OFFER_LETTER" ||
    (hasClauses && (documentData.customClauses?.length || 0) > 2) ||
    Boolean(annualCtc > 0 && hasClauses);

  const PageWrapper = ({
    pageNumber,
    totalPages,
    children,
  }: {
    pageNumber: number;
    totalPages: number;
    children: React.ReactNode;
  }) => {
    if (isPanther) {
      return (
        <PantherLetterhead pageNumber={pageNumber} isSecondary={pageNumber > 1}>
          {children}
        </PantherLetterhead>
      );
    }
    return (
      <KavachLetterhead
        companyConfig={companyConfig}
        pageNumber={pageNumber}
        totalPages={totalPages}
      >
        {children}
      </KavachLetterhead>
    );
  };

  // Reusable sub-components
  const ReferenceAndDate = (
    <div className="flex justify-between items-center text-xs font-medium text-slate-700 pt-1">
      <div>
        <span className="text-slate-500 font-mono">Ref No: </span>
        <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded font-mono">
          {documentData.docNumber || "KX-DOC-2026-0001"}
        </span>
      </div>
      <div>
        <span className="text-slate-500">Date: </span>
        <span className="font-bold text-slate-900 font-mono">
          {documentData.issueDate || new Date().toISOString().split("T")[0]}
        </span>
      </div>
    </div>
  );

  const RecipientDetails = (
    <div className="bg-slate-50/80 p-2.5 rounded-xl border border-slate-200/80 text-xs space-y-0.5">
      <p className="font-bold text-xs text-slate-900">
        To: {documentData.candidateName || "[Candidate Full Name]"}
      </p>
      {documentData.candidateAddress && (
        <p className="text-slate-600">{documentData.candidateAddress}</p>
      )}
      {documentData.candidateEmail && (
        <p className="text-slate-600">Email: {documentData.candidateEmail}</p>
      )}
      {documentData.candidatePhone && (
        <p className="text-slate-600">Phone: {documentData.candidatePhone}</p>
      )}
    </div>
  );

  const DocumentTitleBanner = (
    <div className="text-center my-2">
      <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 underline underline-offset-4 decoration-slate-400">
        {templateInfo?.title || documentData.type.replace("_", " ")}
      </h2>
    </div>
  );

  const MainBodyOpening = (
    <div className="text-xs text-slate-800 leading-relaxed space-y-1.5">
      <p>Dear <span className="font-bold text-black">{documentData.candidateName || "Candidate"}</span>,</p>
      
      {(documentData.type === "OFFER_LETTER" || documentData.type === "EMPLOYMENT_OFFER") && (
        <p>
          We are pleased to offer you the position of{" "}
          <strong className="text-slate-900 font-bold">{documentData.role || "[Position/Role]"}</strong> in our{" "}
          <span className="font-medium">{documentData.department || "Engineering"}</span> department at{" "}
          <span className="font-bold">{companyConfig.companyName}</span>. We were thoroughly impressed with your background and believe your technical abilities will make a significant impact on our organizational goals.
        </p>
      )}

      {documentData.type === "JOINING_LETTER" && (
        <p>
          This letter officially confirms that you have reported for duty and commenced active employment as{" "}
          <strong className="text-slate-900 font-bold">{documentData.role || "[Position/Role]"}</strong> in the{" "}
          <span className="font-medium">{documentData.department || "Engineering"}</span> department at{" "}
          <span className="font-bold">{companyConfig.companyName}</span> effective from{" "}
          <span className="font-bold">{documentData.joiningDate || "[Joining Date]"}</span>.
        </p>
      )}

      {(documentData.type === "INTERNSHIP_LETTER" || documentData.type === "INTERNSHIP_CERTIFICATE") && (
        <p>
          Following your technical assessment, we are delighted to confer this appointment and certification as{" "}
          <strong className="text-slate-900 font-bold">{documentData.role || "Software Engineering Intern"}</strong> at{" "}
          <span className="font-bold">{companyConfig.companyName}</span> starting on{" "}
          <span className="font-bold">{documentData.joiningDate || "[Joining Date]"}</span>.
        </p>
      )}

      {(documentData.type === "CONTRACT_LETTER" || documentData.type === "FREELANCE_CONTRACT") && (
        <p>
          This Service Contract is entered into between{" "}
          <span className="font-bold">{companyConfig.companyName}</span> and{" "}
          <strong className="text-slate-900">{documentData.candidateName || "[Contractor Name]"}</strong> for the provision of professional services in the capacity of{" "}
          <strong className="text-slate-900 font-bold">{documentData.role || "Technical Consultant"}</strong>.
        </p>
      )}

      {(documentData.type === "NDA" || documentData.type === "FREELANCE_NDA") && (
        <p>
          This Non-Disclosure & Confidentiality Agreement is entered into between{" "}
          <span className="font-bold">{companyConfig.companyName}</span> and the recipient identified herein, in order to govern the disclosure, protection, and restricted handling of proprietary assets, trade secrets, and source repositories.
        </p>
      )}

      {documentData.type === "IP_RIGHTS_LETTER" && (
        <p>
          This Intellectual Property Assignment & Rights Letter constitutes a legally binding deed between{" "}
          <span className="font-bold">{companyConfig.companyName}</span> and{" "}
          <strong className="text-slate-900">{documentData.candidateName}</strong> regarding the absolute assignment of all inventions, codebases, models, and works.
        </p>
      )}

      {documentData.type === "MOU" && (
        <p>
          This Memorandum of Understanding (&apos;MOU&apos;) formalizes the collaborative intent and mutual understanding between{" "}
          <span className="font-bold">{companyConfig.companyName}</span> and{" "}
          <strong className="text-slate-900">{documentData.candidateName}</strong> for collaborative technology execution.
        </p>
      )}

      {documentData.type === "POLICY_LETTER" && (
        <p>
          This Policy & Compliance Handbook Acknowledgment confirms that{" "}
          <strong className="text-slate-900">{documentData.candidateName}</strong> has reviewed and agreed to uphold all corporate standards, zero-trust protocols, and operational ethics of{" "}
          <span className="font-bold">{companyConfig.companyName}</span>.
        </p>
      )}

      {documentData.type === "EXPERIENCE_LETTER" && (
        <p>
          This is to officially certify that{" "}
          <strong className="text-slate-900">{documentData.candidateName}</strong> was associated with{" "}
          <span className="font-bold">{companyConfig.companyName}</span> in the professional capacity of{" "}
          <span className="font-medium">{documentData.role}</span> from{" "}
          <span className="font-medium">{documentData.joiningDate}</span> until the successful conclusion of their tenure.
        </p>
      )}

      {documentData.type === "PROMOTION_LETTER" && (
        <p>
          In recognition of your exceptional performance, dedication, and leadership, management is pleased to officially confirm your promotion to the role of{" "}
          <strong className="text-slate-900">{documentData.role}</strong> at{" "}
          <span className="font-bold">{companyConfig.companyName}</span>.
        </p>
      )}

      {documentData.type === "CUSTOM" && (
        <p>
          This document serves as an official formal agreement between{" "}
          <span className="font-bold">{companyConfig.companyName}</span> and{" "}
          <strong className="text-slate-900">{documentData.candidateName}</strong>.
        </p>
      )}
    </div>
  );

  const KeyAppointmentMeta = (
    (
      documentData.type === "OFFER_LETTER" ||
      documentData.type === "EMPLOYMENT_OFFER" ||
      documentData.type === "JOINING_LETTER" ||
      documentData.type === "INTERNSHIP_LETTER" ||
      documentData.type === "INTERNSHIP_CERTIFICATE" ||
      documentData.type === "CONTRACT_LETTER" ||
      documentData.type === "FREELANCE_CONTRACT"
    ) && (
      <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50/70 p-2.5 rounded-xl border border-slate-200/70">
        <div>
          <span className="text-slate-500 font-medium">Designation / Role: </span>
          <span className="font-bold text-slate-900">{documentData.role || "—"}</span>
        </div>
        <div>
          <span className="text-slate-500 font-medium">Department: </span>
          <span className="font-bold text-slate-900">{documentData.department || "Engineering"}</span>
        </div>
        <div>
          <span className="text-slate-500 font-medium">Effective Date: </span>
          <span className="font-bold text-slate-900">{documentData.joiningDate || "—"}</span>
        </div>
        <div>
          <span className="text-slate-500 font-medium">Location: </span>
          <span className="font-bold text-slate-900">{documentData.workLocation || "Noida / Remote"}</span>
        </div>
        <div>
          <span className="text-slate-500 font-medium">Reporting To: </span>
          <span className="font-bold text-slate-900">{documentData.reportingTo || "Engineering Lead"}</span>
        </div>
        <div>
          <span className="text-slate-500 font-medium">Probation: </span>
          <span className="font-bold text-slate-900">{documentData.probationPeriod || "3 Months"}</span>
        </div>
      </div>
    )
  );

  const FinancialsOrStipend = (
    <>
      {documentData.type === "OFFER_LETTER" && annualCtc > 0 && (
        <div className="space-y-1 pt-1">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
            Annual Compensation & Salary Structure (INR)
          </h3>
          <table className="w-full text-xs border border-slate-300 rounded overflow-hidden">
            <thead className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-300">
              <tr>
                <th className="text-left p-1 pl-2.5">Salary Component</th>
                <th className="text-right p-1">Monthly (₹)</th>
                <th className="text-right p-1 pr-2.5">Annual (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-700">
              <tr>
                <td className="p-1 pl-2.5">Basic Salary</td>
                <td className="text-right p-1">{formatCurrency(basicMonthly)}</td>
                <td className="text-right p-1 pr-2.5">{formatCurrency(basicMonthly * 12)}</td>
              </tr>
              <tr>
                <td className="p-1 pl-2.5">House Rent Allowance (HRA)</td>
                <td className="text-right p-1">{formatCurrency(hraMonthly)}</td>
                <td className="text-right p-1 pr-2.5">{formatCurrency(hraMonthly * 12)}</td>
              </tr>
              <tr>
                <td className="p-1 pl-2.5">Special / Flexible Allowance</td>
                <td className="text-right p-1">{formatCurrency(specialAllowanceMonthly)}</td>
                <td className="text-right p-1 pr-2.5">{formatCurrency(specialAllowanceMonthly * 12)}</td>
              </tr>
              <tr>
                <td className="p-1 pl-2.5">Provident Fund (Employer Contrib.)</td>
                <td className="text-right p-1">{formatCurrency(pfMonthly)}</td>
                <td className="text-right p-1 pr-2.5">{formatCurrency(pfMonthly * 12)}</td>
              </tr>
              <tr className="bg-slate-100 font-bold text-slate-900">
                <td className="p-1 pl-2.5">Total Cost to Company (CTC)</td>
                <td className="text-right p-1">{formatCurrency(monthlyGross)}</td>
                <td className="text-right p-1 pr-2.5">{formatCurrency(annualCtc)}</td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {documentData.type === "INTERNSHIP_LETTER" && documentData.stipendMonthly && (
        <div className="bg-amber-50/60 border border-amber-200 p-2.5 rounded-xl text-xs space-y-0.5">
          <span className="font-bold text-slate-900">Monthly Stipend: </span>
          <span className="font-bold text-black text-sm">
            {formatCurrency(documentData.stipendMonthly)} / Month
          </span>
          <p className="text-[11px] text-slate-600">
            Stipend is payable monthly based on attendance and project milestone deliverables.
          </p>
        </div>
      )}
    </>
  );

  const TermsAndClauses = (
    documentData.customClauses && documentData.customClauses.length > 0 && (
      <div className="space-y-1.5 pt-1">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900">
          Terms & Conditions
        </h3>
        <div className="space-y-1.5 text-[11px] text-slate-700 leading-snug">
          {documentData.customClauses.map((clause, idx) => (
            <div key={idx} className="flex gap-1.5 items-start">
              <span className="font-bold text-slate-900 select-none shrink-0">{idx + 1}.</span>
              <span>{clause}</span>
            </div>
          ))}
        </div>
      </div>
    )
  );

  const SignaturesBlock = (
    <div className="pt-4 mt-auto">
      <div className="flex justify-between items-end">
        {/* Authorized Signatory */}
        <div className="space-y-1 relative">
          <p className="text-xs text-slate-700 font-bold">
            For {companyConfig.companyName}
          </p>
          
          <div className="relative">
            {hasSignature ? (
              // eslint-disable-next-html-link
              <img
                src={companyConfig.signeeSignatureUrl || "/certificate/sign.svg"}
                alt="Signature"
                className="h-9 w-auto max-w-[140px] object-contain"
              />
            ) : (
              <div className="h-7 border-b-2 border-slate-400 w-32"></div>
            )}
            {hasStamp && (
              <div className={`absolute -top-4 ${hasSignature ? "left-16" : "left-10"} pointer-events-none select-none z-20`}>
                <OfficialCompanyStamp isPanther={isPanther} />
              </div>
            )}
          </div>

          <div>
            <p className="text-xs font-bold text-slate-900">{companyConfig.signeeName}</p>
            <p className="text-[10px] text-slate-600">{companyConfig.signeeTitle}</p>
          </div>
        </div>

        {/* Candidate Acceptance Signature block */}
        {(documentData.type === "OFFER_LETTER" || documentData.type === "EMPLOYMENT_OFFER" || documentData.type === "NDA" || documentData.type === "INTERNSHIP_LETTER") && (
          <div className="text-right space-y-1">
            <p className="text-xs text-slate-700 font-bold">
              Accepted & Agreed By
            </p>
            <div className="h-7 border-b border-dashed border-slate-400 w-32 ml-auto"></div>
            <div>
              <p className="text-xs font-bold text-slate-900">
                {documentData.candidateName || "Candidate Signature"}
              </p>
              <p className="text-[10px] text-slate-500">Date: ____ / ____ / ________</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // If document spans multiple pages (e.g. Employment Offer with clauses)
  if (isMultiPage) {
    return (
      <div className="flex flex-col items-center">
        {/* ================= PAGE 1 ================= */}
        <PageWrapper pageNumber={1} totalPages={2}>
          <div className="space-y-3 flex-1 flex flex-col">
            {ReferenceAndDate}
            {RecipientDetails}
            {DocumentTitleBanner}
            {MainBodyOpening}
            {KeyAppointmentMeta}
            {FinancialsOrStipend}
          </div>
        </PageWrapper>

        {/* ================= PAGE 2 ================= */}
        <PageWrapper pageNumber={2} totalPages={2}>
          <div className="space-y-3 flex-1 flex flex-col justify-between">
            <div>
              {TermsAndClauses}
              {documentData.additionalNotes && (
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 text-[11px] text-slate-700 italic mt-3">
                  <strong>Notice: </strong> {documentData.additionalNotes}
                </div>
              )}
            </div>
            {SignaturesBlock}
          </div>
        </PageWrapper>
      </div>
    );
  }

  // Single-page layout
  return (
    <PageWrapper pageNumber={1} totalPages={1}>
      <div className="space-y-2.5 flex-1 flex flex-col justify-between">
        <div className="space-y-2">
          {ReferenceAndDate}
          {RecipientDetails}
          {DocumentTitleBanner}
          {MainBodyOpening}
          {KeyAppointmentMeta}
          {FinancialsOrStipend}
          {TermsAndClauses}
          {documentData.additionalNotes && (
            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-[11px] text-slate-700 italic">
              <strong>Notice: </strong> {documentData.additionalNotes}
            </div>
          )}
        </div>
        {SignaturesBlock}
      </div>
    </PageWrapper>
  );
};
