"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharFreelanceNDAFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharFreelanceNDAFormat: React.FC<PantharFreelanceNDAFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const FNDAPage = ({
    children,
    pageNumber,
    totalPages = 5,
  }: {
    children: React.ReactNode;
    pageNumber: number;
    totalPages?: number;
  }) => (
    <DocumentPageShell
      pageNumber={pageNumber}
      totalPages={totalPages}
      companyConfig={companyConfig}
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
  const effectiveDate = documentData.issueDate || "2026";
  const candidateName = documentData.candidateName || "Mohd. Anas";
  const candidateAddress =
    documentData.candidateAddress || "136, Rai Ka Tazia Jhansi, UP";
  const role = documentData.role || "Full Stack Developer";
  const isPanther =
    companyConfig?.letterheadStyle === "panther" ||
    Boolean(companyConfig?.companyName?.toLowerCase().includes("panthar"));
  const companyName =
    companyConfig.companyName ||
    (isPanther ? "Panthar InfoHub Pvt. Ltd." : "KavachX Pvt. Ltd.");
  const signeeName = companyConfig.signeeName || "Abhay Namdev";
  const signeeTitle = companyConfig.signeeTitle || "Founder & CEO";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);
  const companyAddress = isPanther
    ? "Office no. 7, janki tower, kopri, Thane (east) Maharastra"
    : "215, Nainagarh Nagra Jhansi, UP";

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
            <FNDAPage key={pageNum} pageNumber={pageNum} totalPages={pages.length}>
              <div className="flex-1 flex flex-col justify-start">
                <div
                  className="tiptap-rendered-content max-w-none text-black leading-[1.38]"
                  dangerouslySetInnerHTML={{ __html: pageHtml }}
                />
              </div>
            </FNDAPage>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* ================= PAGE 1 (FNDA1 - Part 1) ================= */}
      <FNDAPage pageNumber={1}>
        <div className="space-y-[10px] text-left max-w-[517px]">
          {/* Centered Document Title */}
          <div className="text-center pt-[2px] pb-[3px]">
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
            <strong className="font-bold">{companyName}</strong>, located at {companyAddress}. (referred to as the &quot;Disclosing party&quot;),
          </p>

          <p className="font-bold text-black">And</p>

          <p>
            <strong className="font-bold">{candidateName}</strong> {candidateAddress.replace(/^residing\s+/i, "")} (Referred to as the &quot;Recipient&quot;).
          </p>

          <p>
            <strong>WHEREAS</strong>, the Disclosing Party has valuable and confidential information it wants to share with the Recipient &quot;Purpose&quot;;
          </p>

          <p>
            <strong>WHEREAS</strong>, the Disclosing Party wants to protect its confidential information, and the Recipient agrees to keep it confidential;
          </p>

          <p>
            <strong>NOW, THEREFORE, in consideration of the promises made, the parties agree as follows:</strong>
          </p>

          <div className="pt-[2px]">
            <p className="font-bold text-black mb-[6px]">Terms and Conditions:</p>

            <div className="space-y-[9px]">
              <div>
                <p className="font-bold text-black mb-[2px]">1. Position and Responsibilities</p>
                <p className="text-left leading-[1.48]">
                  As a <strong className="font-semibold">{role}</strong>, you will be responsible for designing, developing, testing, and maintaining web applications across both front-end and back-end systems. You will build responsive user interfaces, develop server-side logic, integrate APIs and databases, and ensure application performance, security, and scalability. You are expected to write clean, maintainable code, troubleshoot technical issues, collaborate with UI/UX designers and other team members, maintain technical documentation, and deliver high-quality solutions while contributing to the Company&apos;s overall growth and success.
                </p>
              </div>

              <div>
                <p className="font-bold text-black mb-[2px]">2. Communication</p>
                <p className="text-left leading-[1.48]">
                  You are required to maintain regular communication with your designated coordinator and team members.Timely updates on project status and challenges are essential for effective collaboration.
                </p>
              </div>
            </div>
          </div>
        </div>
      </FNDAPage>

      {/* ================= PAGE 2 (FNDA1 - Part 2) ================= */}
      <FNDAPage pageNumber={2}>
        <div className="space-y-[9px] text-left max-w-[517px]">
          <div>
            <p className="font-bold text-black mb-[2px]">3. Performance Standards</p>
            <p className="text-left leading-[1.48]">
              You are expected to perform your duties to a professional standard. Your work will be regularly evaluated, and consistent failure to meet performance expectations may result in disciplinary action, including termination.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">4. Freelancer at Will</p>
            <p className="text-left leading-[1.48]">
              Your Freelance Engagement with the company is &quot;at will.&quot; This means that either you or the company can terminate the freelance relationship at any time, with or without cause, and with or without notice.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">5. Confidentiality</p>
            <p className="text-left leading-[1.48]">
              You are required to maintain the confidentiality of all proprietary and sensitive information related to the company, its clients, and projects during and after your Freelance.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">6. Intellectual Property</p>
            <p className="text-left leading-[1.48]">
              Any sales materials, leads, proposals, or business-related work created during the freelance engagement shall remain the property of Panthar InfoHub Pvt. Ltd. The Sales Executive shall not use or share them without prior written approval.
            </p>
          </div>

          <div className="pt-[1px]">
            <p className="font-bold text-black mb-[2px]">Onboarding Process:</p>
            <p className="text-left leading-[1.48]">
              <strong className="font-bold">Pre-Employment Requirements:</strong> Please provide the necessary documentation, such as identification, or certifications, as applicable.
            </p>
            <p className="text-left leading-[1.48] pt-[3px]">
              <strong className="font-bold">Orientation:</strong> You will participate in a comprehensive orientation program to familiarize yourself with our company culture, policies, and procedures.
            </p>
          </div>

          <div className="pt-[2px] space-y-[4px]">
            <p className="text-left leading-[1.48]">
              Please note that this offer is contingent upon the successful completion of all pre-freelance requirements and background checks.
            </p>
            <p className="text-left leading-[1.48]">
              To accept this offer, please sign and return a copy of this letter by 14th October 2026 indicating your acceptance of the terms and conditions. If you have any questions or require further clarification, please do not hesitate to contact us.
            </p>
            <p className="text-left leading-[1.48]">
              We are thrilled to have you join our team and look forward to working together to achieve great things. We believe that your skills and expertise will contribute significantly to the growth and success of our startup.
            </p>
            <p className="text-left font-medium pt-[2px]">
              Congratulations once again on your offer of Freelance!
            </p>
          </div>
        </div>
      </FNDAPage>

      {/* ================= PAGE 3 (FNDA2) ================= */}
      <FNDAPage pageNumber={3}>
        <div className="space-y-[9px] text-left max-w-[517px]">
          <div>
            <p className="font-bold text-black">
              Project Name: <span className="font-bold">{projectName}</span>
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">1. Purpose</p>
            <p className="text-left leading-[1.48]">
              The purpose of this Agreement is to protect the confidentiality of certain confidential and proprietary information related to the Company&apos;s projects, <strong className="font-bold">{projectScope}</strong>, including but not limited to code, designs, processes, and other sensitive information.
            </p>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">2. Definition of Confidential Information</p>
            <p className="text-left leading-[1.48]">
              Purposes of this Agreement, <strong className="font-bold">&quot;Confidential Information&quot;</strong> means any information, whether written, oral, electronic, or in any other form, that is disclosed to or obtained by the Employee and relates to the Company&apos;s project, <strong className="font-bold">{projectScope}</strong>, including but not limited to:
            </p>
            <ul className="list-disc pl-5 pt-[3px] space-y-[2px] text-left leading-[1.48]">
              <li>Source code, object code, and any related documentation</li>
              <li>Technical specifications, designs, and methodologies</li>
              <li>Business strategies, financial information, and project details</li>
              <li>Any other information identified by the Company as confidential or proprietary</li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">3. Obligations of the Freelance</p>
            <p className="font-bold text-black text-left mb-[1px]">The Employee agrees to:</p>
            <ul className="list-disc pl-5 pt-[1px] space-y-[2px] text-left leading-[1.48]">
              <li>Maintain the confidentiality of the Confidential Information and not disclose it to any third party without the prior written consent of the Company.</li>
              <li>Use the Confidential Information solely for the purpose of performing duties related to the {projectScope}.</li>
              <li>Take all reasonable measures to protect the Confidential Information from unauthorized access, disclosure, or use.</li>
            </ul>
          </div>

          <div>
            <p className="font-bold text-black mb-[2px]">3. Return of Materials</p>
            <p className="text-left leading-[1.48]">
              Upon termination of Freelance or at the request of the Company, the Freelancer agrees to promptly return all materials containing Confidential Information, including but not limited to documents, electronic files, and any other tangible items.
            </p>
          </div>
        </div>
      </FNDAPage>

      {/* ================= PAGE 4 (FNDA3) ================= */}
      <FNDAPage pageNumber={4}>
        <div className="space-y-[9px] text-left max-w-[517px]">
          <div>
            <p className="font-bold text-black mb-[2px]">3. Consequences of Breach</p>
            <p className="text-left leading-[1.48]">
              In the event of a breach of this Agreement by the Freelancer, including unauthorized disclosure or use of Confidential Information, the Freelancer agrees to pay a fine of INR 50,00,000 (Fifty Lakhs Indian Rupees) to the Company as liquidated damages. The fine is intended to compensate the Company for potential losses and is not a penalty.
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
              This Agreement shall be governed by and construed in accordance with the laws of {governingJurisdiction}.
            </p>
          </div>

          <div className="pt-[2px]">
            <p className="font-bold uppercase text-black mb-[2px]">
              OWNERSHIP AND RETURN OF CONFIDENTIAL INFORMATION
            </p>
            <p className="text-left leading-[1.48]">
              <strong>a.</strong> The Confidential Information shared under this Agreement remains the property of the Disclosing Party. The Recipient does not gain any rights or licenses except for what is necessary for the Purpose.
            </p>
            <p className="text-left leading-[1.48] pt-[3px]">
              <strong>b.</strong> If requested by the Disclosing Party or upon termination of this Agreement, the Recipient must promptly return or destroy all copies of the Confidential Information and confirm in writing that it has done so.
            </p>
          </div>

          <div className="pt-[2px]">
            <p className="font-bold uppercase text-black mb-[2px]">
              TERM AND TERMINATION
            </p>
            <p className="text-left leading-[1.48]">
              <strong>a.</strong> This Agreement starts on the Effective Date and continues until [Specify duration or termination conditions, e.g., a specific number of years or until completion of the Purpose].
            </p>
            <p className="text-left leading-[1.48] pt-[3px]">
              <strong>b.</strong> Either party may end this Agreement at any time for any reason by giving written notice. The confidentiality obligations will still apply even after termination.
            </p>
          </div>
        </div>
      </FNDAPage>

      {/* ================= PAGE 5 (FNDA4) ================= */}
      <FNDAPage pageNumber={5}>
        <div className="space-y-[11px] text-left max-w-[517px]">
          <div>
            <p className="font-bold uppercase text-black mb-[3px]">
              ENTIRE AGREEMENT
            </p>
            <p className="text-left leading-[1.48]">
              This Agreement represents the complete understanding between the parties regarding the Confidential Information and supersedes any previous agreements or discussions on the same subject matter.
            </p>
          </div>

          <p className="font-bold text-black pt-[2px]">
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

            {/* Right Signee: Recipient / Freelancer */}
            <div className="space-y-[3px]">
              <p className="font-bold text-black uppercase">Recipient</p>
              <p>Name: <span className="font-semibold">{candidateName}</span></p>
              <p>Title: <span className="font-semibold">{role}</span></p>
              <p className="pt-[4px]">Signature: <span className="font-mono text-black/40">______________________</span></p>
            </div>
          </div>
        </div>
      </FNDAPage>
    </div>
  );
};
