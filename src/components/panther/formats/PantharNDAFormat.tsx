"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharNDAFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

interface NDAPageProps {
  children: React.ReactNode;
  pageNumber: number;
  companyConfig?: CompanyConfig;
}

const NDAPage: React.FC<NDAPageProps> = ({
  children,
  pageNumber,
  companyConfig,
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

export const PantharNDAFormat: React.FC<PantharNDAFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const effectiveDate = documentData.issueDate || "2025";
  const candidateName = documentData.candidateName || "Rashi Rai";
  const candidateAddress =
    documentData.candidateAddress || "Mahaveer Nagar, Aaramachine BHEL Jhansi.";
  const role = documentData.role || "Marketing";
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const companyName =
    companyConfig?.companyName || (isPanther ? "PANTHAR INFOHUB PVT LTD" : "KavachX Pvt. Ltd.");
  const signeeName = companyConfig?.signeeName || "Abhay Namdev";
  const signeeTitle = companyConfig?.signeeTitle || "Founder & CEO";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);
  const companyAddress = isPanther
    ? "Office no. 7, janki tower, kopri, Thane (east) Maharashtra."
    : (companyConfig?.address || "215, Nainagarh Nagra Jhansi, UP.");

  const projectName =
    documentData.projectName ||
    (isPanther ? "Panthar Technology Systems & Client Deliverables" : "Suraksha Kavach");
  const projectScope = isPanther
    ? "Panthar InfoHub and its client development projects"
    : "KavachX and related safety infrastructure projects";
  const governingJurisdiction = isPanther
    ? "Thane / Mumbai (Maharashtra)"
    : "Jhansi (Uttar Pradesh)";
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
      {/* ================= PAGE 1 (NDA1) ================= */}
      <NDAPage companyConfig={companyConfig} pageNumber={1}>
        <div className="space-y-[11px] text-left max-w-[517px]">
          {/* Centered Document Title */}
          <div className="text-center pt-[2px] pb-[4px]">
            <h2
              className="font-bold uppercase tracking-[0.02em] text-black underline decoration-1 underline-offset-[3px] inline-block"
              style={{ fontSize: "12px", fontFamily: FONT_INTER }}
            >
              NON-DISCLOSURE AGREEMENT (NDA)
            </h2>
          </div>

          <p>
            This Agreement (the &quot;Agreement&quot;) is made and entered into on{" "}
            <span className="font-normal">{effectiveDate}</span> (the &quot;Effective Date&quot;), between:
          </p>

          <p>
            <strong className="font-bold">{companyName}</strong>, located at {companyAddress} (referred to as the &quot;Disclosing party&quot;),
          </p>

          <p className="font-bold text-black">And</p>

          <p>
            <strong className="font-bold">{candidateName}</strong>, residing {candidateAddress.replace(/^residing\s+/i, "")} (Referred to as the &quot;Recipient&quot;).
          </p>

          <p>
            <strong>WHEREAS</strong>, the Disclosing Party has valuable and confidential information it wants to share with the Employee (&quot;Purpose&quot;);
          </p>

          <p>
            <strong>WHEREAS</strong>, the Disclosing Party wants to protect its confidential information, and the Employee agrees to keep it confidential;
          </p>

          <p>
            <strong>NOW, THEREFORE</strong>, in consideration of the promises made, the parties agree as follows:
          </p>

          <div className="pt-[2px]">
            <p className="font-bold text-black mb-[8px]">Terms and Conditions:</p>

            <div className="space-y-[10px]">
              <div>
                <p className="font-bold text-black mb-[3px]">1. Position and Responsibilities</p>
                <p className="text-left leading-[1.48]">
                  As a <strong className="font-semibold">{role}</strong>, you will support the design and execution of user-focused interfaces and experiences, working closely with the development and design teams. Your role will involve assisting in the creation of engaging digital content, improving product usability, and ensuring consistent brand messaging. You are expected to contribute innovative ideas, meet deadlines, and maintain high standards of quality in all marketing-related tasks.
                </p>
              </div>

              <div>
                <p className="font-bold text-black mb-[3px]">2. Communication</p>
                <p className="text-left leading-[1.48]">
                  You are required to maintain regular communication with your designated coordinator and team members. Timely updates on project status and challenges are essential for effective collaboration.
                </p>
              </div>
            </div>
          </div>
        </div>
      </NDAPage>

      {/* ================= PAGE 2 (NDA2) ================= */}
      <NDAPage companyConfig={companyConfig} pageNumber={2}>
        <div className="space-y-[10px] text-left max-w-[517px]">
          <div>
            <p className="font-bold text-black">
              Project Name: <span className="font-bold">{projectName}</span>
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">1. Purpose</p>
            <p className="text-left leading-[1.48]">
              The purpose of this Agreement is to protect the confidentiality of certain confidential and proprietary information related to the Company&apos;s project, {projectName}, including but not limited to code, designs, processes, and other sensitive information.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">2. Definition of Confidential Information</p>
            <p className="text-left leading-[1.48]">
              Purposes of this Agreement, &quot;Confidential Information&quot; means any information, whether written, oral, electronic, or in any other form, that is disclosed to or obtained by the Employee and relates to the Company&apos;s project, {projectName}, including but not limited to:
            </p>
            <ul className="list-disc pl-5 pt-[3px] space-y-[2px] text-left leading-[1.48]">
              <li>Source code, object code, and any related documentation</li>
              <li>Technical specifications, designs, and methodologies</li>
              <li>Business strategies, financial information, and project details</li>
              <li>Any other information identified by the Company as confidential or proprietary</li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">3. Obligations of the Employee</p>
            <p className="text-left leading-[1.48]">The Employee agrees to:</p>
            <ul className="list-disc pl-5 pt-[3px] space-y-[2px] text-left leading-[1.48]">
              <li>Maintain the confidentiality of the Confidential Information and not disclose it to any third party without the prior written consent of the Company.</li>
              <li>Use the Confidential Information solely for the purpose of performing duties related to the {projectName}.</li>
              <li>Take all reasonable measures to protect the Confidential Information from unauthorized access, disclosure, or use.</li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">3. Return of Materials</p>
            <p className="text-left leading-[1.48]">
              Upon termination of employment or at the request of the Company, the Employee agrees to promptly return all materials containing Confidential Information, including but not limited to documents, electronic files, and any other tangible items.
            </p>
          </div>
        </div>
      </NDAPage>

      {/* ================= PAGE 3 (NDA3) ================= */}
      <NDAPage companyConfig={companyConfig} pageNumber={3}>
        <div className="space-y-[12px] text-left max-w-[517px]">
          <div>
            <p className="font-bold text-black mb-[2px]">3. Consequences of Breach</p>
            <p className="text-left leading-[1.48]">
              In the event of a breach of this Agreement by the Employee, including unauthorized disclosure or use of Confidential Information, the Employee agrees to pay a fine of <strong className="font-semibold">INR 50,00,000 (Fifty Lakhs Indian Rupees)</strong> to the Company as liquidated damages. The fine is intended to compensate the Company for potential losses and is not a penalty.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">6. Term</p>
            <p className="text-left leading-[1.48]">
              This Agreement shall commence on the date first written above and shall continue in effect for as long as the Confidential Information remains confidential, which may extend beyond the termination of employment.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">7. Governing Law</p>
            <p className="text-left leading-[1.48]">
              This Agreement shall be governed by and construed in accordance with the laws of <strong className="font-semibold">{governingJurisdiction}</strong>.
            </p>
          </div>

          <div className="pt-[2px]">
            <p className="font-bold uppercase text-black mb-[3px]">
              OWNERSHIP AND RETURN OF CONFIDENTIAL INFORMATION
            </p>
            <p className="text-left leading-[1.48]">
              <strong>a.</strong> The Confidential Information shared under this Agreement remains the property of the Disclosing Party. The Recipient does not gain any rights or licenses except for what is necessary for the Purpose.
            </p>
            <p className="text-left leading-[1.48] pt-[5px]">
              <strong>b.</strong> If requested by the Disclosing Party or upon termination of this Agreement, the Recipient must promptly return or destroy all copies of the Confidential Information and confirm in writing that it has done so.
            </p>
          </div>
        </div>
      </NDAPage>

      {/* ================= PAGE 4 (NDA4) ================= */}
      <NDAPage companyConfig={companyConfig} pageNumber={4}>
        <div className="space-y-[12px] text-left max-w-[517px]">
          <div className="pt-[2px]">
            <p className="font-bold uppercase text-black mb-[3px]">
              TERM AND TERMINATION
            </p>
            <p className="text-left leading-[1.48]">
              <strong>a.</strong> This Agreement starts on the Effective Date and continues until [Specify duration or termination conditions, e.g., a specific number of years or until completion of the Purpose].
            </p>
            <p className="text-left leading-[1.48] pt-[5px]">
              <strong>b.</strong> Either party may end this Agreement at any time for any reason by giving written notice. The confidentiality obligations will still apply even after termination.
            </p>
          </div>

          <div>
            <p className="font-bold uppercase text-black mb-[3px]">
              ENTIRE AGREEMENT
            </p>
            <p className="text-left leading-[1.48]">
              This Agreement represents the complete understanding between the parties regarding the Confidential Information and supersedes any previous agreements or discussions on the same subject matter.
            </p>
          </div>

          <p className="font-semibold text-black pt-[2px]">
            IN WITNESS WHEREOF, the parties have executed this Non-Disclosure Agreement as of the Effective Date.
          </p>

          {/* Execution Signatures Grid */}
          <div className="grid grid-cols-2 gap-8 pt-[20px] relative">
            {/* Left Signee: Company (Panthar / KavachX) */}
            <div className="space-y-[3px] relative">
              <p className="font-bold text-black uppercase">{companyName}.</p>
              <p>Name: <span className="font-semibold">{signeeName}</span></p>
              <p>Title: <span className="font-semibold">{signeeTitle}</span></p>
              <div className="pt-[4px] relative">
                <p>Signature:</p>
                {hasSignature && (
                  // eslint-disable-next-html-link
                  <img
                    src={companyConfig?.signeeSignatureUrl || "/certificate/sign.svg"}
                    alt="Authorized Signature"
                    className="h-8 object-contain absolute -top-4 left-16 pointer-events-none select-none z-10"
                  />
                )}
                {hasStamp && (
                  <div className={`absolute -top-3 ${hasSignature ? "left-28" : "left-16"} pointer-events-none select-none z-20`}>
                    <OfficialCompanyStamp isPanther={isPanther} />
                  </div>
                )}
              </div>
            </div>

            {/* Right Signee: Recipient / Employee */}
            <div className="space-y-[3px]">
              <p className="font-bold text-black uppercase">Recipient</p>
              <p>Name: <span className="font-semibold">{candidateName}</span></p>
              <p>Title: <span className="font-semibold">{role}</span></p>
              <p className="pt-[4px]">Signature: <span className="font-mono text-black/40">______________________</span></p>
            </div>
          </div>
        </div>
      </NDAPage>
    </div>
  );
};
