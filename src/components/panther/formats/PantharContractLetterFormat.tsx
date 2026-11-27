"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharContractLetterFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharContractLetterFormat: React.FC<PantharContractLetterFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const effectiveDate = documentData.issueDate || "24 September 2026";
  const candidateName = documentData.candidateName || "Sharad Sengar";
  const firstName = candidateName.split(" ")[0] || "Sharad";
  const candidateAddress =
    documentData.candidateAddress ||
    "Vill Chakara Post Ghat Lahchura, MAURANIPUR, Jhansi, 284204";
  const role = documentData.role || "Senior Mobile Developer";
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const companyName =
    companyConfig?.companyName || (isPanther ? "Panthar InfoHub" : "KavachX Pvt. Ltd.");
  const signeeName = companyConfig?.signeeName || "Abhay Namdev";
  const signeeTitle = companyConfig?.signeeTitle || "Founder & CEO";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);
  const companyAddressLines = isPanther
    ? ["Block No 7, 1st Floor, Janki Tower, Kopri Gaon, Thane( East ) - 400603", "Maharashtra India"]
    : ["215, Nainagarh Nagra Jhansi, UP"];
  const docNumber = documentData.docNumber || "KX-DOC-2026-0004";
  const isBlankMode = documentData.employmentContentMode === "blank";

  // Reusable page wrapper ensuring exact 595px x 842px dimensions
  const ContractPage = ({
    children,
    pageNumber,
  }: {
    children: React.ReactNode;
    pageNumber: number;
  }) => (
    <DocumentPageShell
      companyConfig={companyConfig}
      pageNumber={pageNumber}
      totalPages={4}
      contentClassName="px-[39px] pt-[16px] pb-[16px] flex flex-col justify-start text-left select-text [&_.font-bold]:text-[12px] [&_strong]:text-[12px] [&_strong]:font-bold [&_b]:text-[12px] [&_b]:font-bold [&_h2]:text-[12px] [&_h2]:font-bold"
      contentStyle={{
        fontFamily: FONT_INTER,
        fontSize: "11px",
        fontWeight: 400,
        letterSpacing: "0.015em",
        lineHeight: 1.5,
        color: "#000000",
      }}
    >
      {children}
    </DocumentPageShell>
  );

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
                  className="tiptap-rendered-content text-left text-black"
                  style={{
                    fontSize: documentData.customFontSize || "11px",
                    lineHeight: 1.45,
                    fontFamily: FONT_INTER,
                  }}
                  dangerouslySetInnerHTML={{
                    __html: pageHtml,
                  }}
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
      {/* ================= PAGE 1 ================= */}
      <ContractPage pageNumber={1}>
        <div className="space-y-[9px] text-left max-w-[517px]">
          {/* Centered Document Title */}
          <div className="text-center pt-[1px] pb-[3px]">
            <h2
              className="font-bold uppercase tracking-[0.02em] text-black underline decoration-1 underline-offset-[3px] inline-block"
              style={{ fontSize: "12px", fontFamily: FONT_INTER }}
            >
              EMPLOYEE AGREEMENT LETTER
            </h2>
          </div>

          {/* Sender & Date Block */}
          <div className="space-y-[1px] text-[10.5px]">
            <p className="font-bold uppercase text-black text-[11px]">{companyName.toUpperCase()}</p>
            {companyAddressLines.map((line, idx) => (
              <p key={idx} className="text-black/85">{line}</p>
            ))}
            <p className="font-bold text-black pt-[2px]">Date: {effectiveDate}</p>
          </div>

          {/* Recipient Block */}
          <div className="space-y-[1px] pt-[2px]">
            <p className="font-bold text-black uppercase">TO,</p>
            <p className="font-bold text-black">{candidateName}</p>
            <p className="font-bold text-black whitespace-pre-line leading-tight">
              {candidateAddress}
            </p>
          </div>

          {/* Subject Line */}
          <div className="pt-[2px]">
            <p className="font-bold text-black uppercase tracking-tight">
              SUBJECT: SIX-MONTH EMPLOYMENT AGREEMENT
            </p>
          </div>

          {/* Salutation & Offer Lead */}
          <div className="space-y-[4px]">
            <p className="text-black">Dear {firstName},</p>
            <p className="text-left leading-[1.48]">
              We are pleased to offer you employment with {companyName} for the position of {role}. This agreement sets out the terms and conditions governing your employment with the Company for a fixed period of six (6) months.
            </p>
          </div>

          {/* Clause 1 & 2 */}
          <div className="space-y-[7px] pt-[2px]">
            <div>
              <p className="font-bold uppercase text-black mb-[2px]">1. POSITION AND RESPONSIBILITIES</p>
              <p className="text-left leading-[1.48]">
                You will be appointed as {role} and will be responsible for performing the duties and responsibilities assigned to you by the Company from time to time.
              </p>
              <p className="text-left leading-[1.48] pt-[2px]">
                You are expected to perform your responsibilities professionally, efficiently, and in the best interests of the Company.
              </p>
            </div>

            <div>
              <p className="font-bold uppercase text-black mb-[2px]">2. TERM OF AGREEMENT</p>
              <p className="text-left leading-[1.48]">
                This employment agreement shall remain valid for a period of six (6) months from the date of joining.
              </p>
              <p className="text-left leading-[1.48] pt-[2px]">
                Upon completion of the six-month period, the Company may, based on performance, business requirements, and mutual agreement, extend or renew the employment agreement.
              </p>
            </div>
          </div>
        </div>
      </ContractPage>

      {/* ================= PAGE 2 ================= */}
      <ContractPage pageNumber={2}>
        <div className="space-y-[9px] text-left max-w-[517px]">
          <div>
            <p className="font-bold uppercase text-black mb-[2px]">3. EMPLOYMENT TERMS</p>
            <p className="text-left leading-[1.48]">
              Your employment terms, including remuneration and other applicable benefits, shall be governed by the terms communicated separately by the Company and applicable Company policies.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              Any revision or change in employment terms shall be communicated by the Company as applicable.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">4. WORKING HOURS AND ATTENDANCE</p>
            <p className="text-left leading-[1.48]">
              You shall follow the Company&apos;s prescribed working hours, attendance policies, holidays, and leave procedures.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              Regular attendance, punctuality, and timely completion of assigned responsibilities are expected throughout the period of employment.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">5. PERFORMANCE REVIEW</p>
            <p className="text-left leading-[1.48]">
              Your performance may be reviewed periodically based on your work quality, productivity, attendance, conduct, teamwork, and achievement of assigned responsibilities.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              Continuation or extension of employment after the six-month period may be considered based on your overall performance and the Company&apos;s requirements.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">6. CONFIDENTIALITY</p>
            <p className="text-left leading-[1.48]">
              During your employment, you may have access to confidential information relating to the Company&apos;s business, clients, products, software, source code, designs, financial information, strategies, documentation, and other proprietary information.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              You agree to maintain strict confidentiality and shall not disclose, copy, distribute, or misuse such information without prior authorization from the Company.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">7. INTELLECTUAL PROPERTY</p>
            <p className="text-left leading-[1.48]">
              Any software, designs, documents, content, source code, concepts, processes, inventions, or other work created by you in connection with your employment or using Company resources shall belong to {companyName}, subject to applicable law.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">8. COMPANY PROPERTY</p>
            <p className="text-left leading-[1.48]">
              All Company property, including laptops, devices, documents, files, software accounts, access credentials, and other resources provided to you must be handled responsibly and returned to the Company upon completion or termination of employment.
            </p>
          </div>
        </div>
      </ContractPage>

      {/* ================= PAGE 3 ================= */}
      <ContractPage pageNumber={3}>
        <div className="space-y-[10px] text-left max-w-[517px]">
          <div>
            <p className="font-bold uppercase text-black mb-[2px]">9. CONFLICT OF INTEREST</p>
            <p className="text-left leading-[1.48]">
              You shall not undertake any external employment, freelance work, consultancy, or business activity that conflicts with your responsibilities or the interests of {companyName} without prior written approval from the Company.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">10. TERMINATION</p>
            <p className="text-left leading-[1.48]">
              Either party may terminate the employment by providing 90 day&apos;s written notice, subject to Company policy and applicable law.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              The Company reserves the right to terminate employment without notice in cases of serious misconduct, breach of confidentiality, fraud, unauthorized disclosure of Company information, repeated violation of Company policies, or other grounds permitted by applicable law.
            </p>
            <p className="text-left leading-[1.48] pt-[2px]">
              Upon termination, you shall complete the necessary handover and return all Company property and confidential information.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">11. COMPANY POLICIES</p>
            <p className="text-left leading-[1.48]">
              You agree to comply with all applicable Company rules, policies, procedures, security requirements, and instructions issued by the Company from time to time.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[2px]">12. GOVERNING LAW</p>
            <p className="text-left leading-[1.48]">
              This agreement shall be governed by the applicable laws of India. Any disputes arising in connection with this agreement shall be subject to the jurisdiction of the appropriate courts having jurisdiction over the Company.
            </p>
          </div>

          <div className="pt-[2px]">
            <p className="font-bold uppercase text-black mb-[2px]">13. ACCEPTANCE</p>
            <p className="text-left leading-[1.48]">
              By signing below, both parties acknowledge that they have read, understood, and agreed to the terms and conditions of this six-month employment agreement.
            </p>
            <p className="text-left leading-[1.48] pt-[4px]">
              We welcome you to {companyName} and look forward to your contribution and professional growth with the Company.
            </p>
          </div>
        </div>
      </ContractPage>

      {/* ================= PAGE 4 (Frame S3) ================= */}
      <ContractPage pageNumber={4}>
        <div className="space-y-[18px] text-left max-w-[517px]">
          {/* Company Execution Block */}
          <div className="space-y-[3px] relative pt-[10px]">
            <p className="font-bold text-black uppercase">For {companyName}</p>
            <p className="pt-[6px] text-black">Authorized Signatory</p>
            <p className="text-black">Name: <span className="underline font-normal inline-block min-w-[120px]">{signeeName}</span></p>
            <p className="text-black">Designation: <span className="underline font-normal inline-block min-w-[100px]">{signeeTitle}</span></p>
            <div className="pt-[4px] relative">
              <p className="text-black">Signature: <span className="font-mono text-black/40">___________________________</span></p>
              {hasSignature && (
                // eslint-disable-next-html-link
                <img
                  src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                  alt="Authorized Signature"
                  className="h-8 object-contain absolute -top-4 left-20 pointer-events-none select-none z-10"
                />
              )}
              {hasStamp && (
                <div className={`absolute -top-6 ${hasSignature ? "left-32" : "left-24"} pointer-events-none select-none z-20`}>
                  <OfficialCompanyStamp isPanther={isPanther} />
                </div>
              )}
            </div>
          </div>

          {/* Employee Acceptance Section */}
          <div className="pt-[20px] space-y-[8px]">
            <p className="font-bold text-black uppercase tracking-tight">EMPLOYEE ACCEPTANCE</p>
            <p className="text-left leading-[1.5] text-black/90">
              I, [Employee Full Name], confirm that I have read, understood, and agreed to the terms and conditions mentioned in this agreement and agree to abide by the Company&apos;s policies during my employment.
            </p>

            <div className="pt-[14px] space-y-[7px]">
              <p className="text-black">
                Employee Name: <span className="underline font-normal inline-block min-w-[200px]">{candidateName}</span>
              </p>
              <p className="text-black">
                Signature: <span className="font-mono text-black/40">__________________________________________</span>
              </p>
              <p className="text-black">
                Date: <span className="underline font-normal inline-block min-w-[160px]">{effectiveDate}</span>
              </p>
              <p className="text-black">
                Employee ID: <span className="underline font-normal inline-block min-w-[140px]">{docNumber}</span>
              </p>
            </div>
          </div>
        </div>
      </ContractPage>
    </div>
  );
};
