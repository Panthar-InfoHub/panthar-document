"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { KavachLetterhead } from "@/components/kavachx/letterhead/KavachLetterhead";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";

interface KavachFreelanceNDAFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const KavachFreelanceNDAFormat: React.FC<KavachFreelanceNDAFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const effectiveDate = documentData.issueDate || "2026";
  const candidateName = documentData.candidateName || "Mohd. Anas";
  const candidateAddress =
    documentData.candidateAddress || "136, Rai Ka Tazia Jhansi, UP";
  const companyName = companyConfig.companyName || "KavachX Pvt. Ltd.";
  const signeeName = companyConfig.signeeName || "Abhay Namdev";
  const signeeTitle = companyConfig.signeeTitle || "Founder & CEO";

  const hasSignature = documentData.includeSignature !== undefined
    ? Boolean(documentData.includeSignature)
    : Boolean(documentData.includeSignatureAndStamp ?? true);

  const hasStamp = Boolean(documentData.includeStamp);

  return (
    <div className="flex flex-col items-center">
      {/* ================= PAGE 1 (F NDA.) ================= */}
      <KavachLetterhead
        companyConfig={companyConfig}
        pageNumber={1}
        totalPages={4}
      >
        <div className="space-y-[9px] text-left max-w-[517px]">
          {/* Centered Document Title */}
          <div className="text-center pt-[2px] pb-[4px]">
            <h1
              className="font-bold uppercase tracking-[0.02em] text-black"
              style={{ fontSize: "12px", fontFamily: FONT_INTER }}
            >
              NON-DISCLOSURE AND CONFIDENTIALITY AGREEMENT
            </h1>
            <p
              className="font-semibold text-black mt-[1px]"
              style={{ fontSize: "11px", fontFamily: FONT_INTER }}
            >
              (Freelancer / Independent Contractor Agreement)
            </p>
          </div>

          <p>
            This Non-Disclosure and Confidentiality Agreement (this &quot;Agreement&quot;) is made and entered
            into on this <span className="font-semibold">{effectiveDate}</span> (&quot;Effective Date&quot;)
          </p>

          <p className="font-bold text-black uppercase tracking-wider text-[11px]">
            BY AND BETWEEN
          </p>

          <p>
            <strong className="font-bold">{companyName}</strong>, a company incorporated under the laws of India,
            having its registered office at 215, Nainagarh Nagra Jhansi, UP (hereinafter referred to as &quot;KavachX&quot;
            or the &quot;Company&quot;, which expression shall, unless repugnant to the context or meaning thereof, be deemed
            to mean and include its successors, affiliates, subsidiaries, and permitted assigns), of the FIRST PART;
          </p>

          <p className="font-bold text-black uppercase tracking-wider text-[11px]">AND</p>

          <p>
            <strong className="font-bold">{candidateName}</strong>, residing at {candidateAddress.replace(/^residing\s+/i, "")} (hereinafter referred to as the &quot;Freelancer&quot; or the &quot;Receiving Party&quot;,
            which expression shall, unless repugnant to the context or meaning thereof, be deemed to mean and include their
            heirs, legal representatives, and permitted assigns), of the SECOND PART.
          </p>

          <p>
            KavachX and the Freelancer are hereinafter individually referred to as a &quot;Party&quot; and collectively as the &quot;Parties.&quot;
          </p>

          <p className="font-bold text-black uppercase tracking-wider text-[11px] pt-[2px]">
            RECITALS
          </p>

          <p>
            <strong>WHEREAS</strong>, KavachX is engaged in the business of providing enterprise technology and cybersecurity
            products, platforms, and services, and in the course of such business, develops, possesses, and maintains valuable
            proprietary, technical, commercial, and operational information;
          </p>

          <p>
            <strong>WHEREAS</strong>, the Freelancer is engaged by KavachX in a capacity that requires or may require access
            to such proprietary and Confidential Information (as defined below) for the performance of the Freelancer&apos;s
            services and obligations;
          </p>

          <p>
            <strong>WHEREAS</strong>, KavachX wishes to protect the confidentiality of its Confidential Information and, in
            certain circumstances, may also receive or have access to confidential information belonging to the Freelancer,
            and both Parties wish to establish their respective rights and obligations with respect to the protection, use,
            and disclosure of such information;
          </p>
        </div>
      </KavachLetterhead>

      {/* ================= PAGE 2 (F NDA1) ================= */}
      <KavachLetterhead
        companyConfig={companyConfig}
        pageNumber={2}
        totalPages={4}
      >
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p>
            <strong>NOW, THEREFORE</strong>, in consideration of the mutual covenants, terms, and conditions set forth
            herein, and for other good and valuable consideration, the receipt and sufficiency of which is hereby acknowledged,
            the Parties agree as follows:
          </p>

          <div>
            <h2 className="font-bold text-black text-[11.5px] uppercase tracking-wide mb-[4px]">
              1. DEFINITIONS
            </h2>
            <p className="mb-[6px]">
              <strong>1.1 &quot;Confidential Information&quot;</strong> means any and all non-public, proprietary, or sensitive
              information, in any form or medium (whether oral, written, electronic, visual, or otherwise), that is disclosed
              by or on behalf of the Disclosing Party to the Receiving Party, or to which the Receiving Party gains access in
              connection with their engagement, provision of services, or other professional relationship with KavachX, including
              but not limited to:
            </p>

            <ul className="space-y-[4px] pl-1">
              <li>
                <strong>(i)</strong> Source code, object code, software architecture, algorithms, system designs, technical
                specifications, security protocols, vulnerability assessments, penetration testing methodologies, threat
                intelligence, and other technical or engineering data relating to KavachX&apos;s products and platforms;
              </li>
              <li>
                <strong>(ii)</strong> Business plans, strategies, financial information, pricing models, budgets, forecasts, and
                unpublished financial statements;
              </li>
              <li>
                <strong>(iii)</strong> Customer lists, client data, vendor information, supplier terms, and details of business
                relationships and negotiations;
              </li>
              <li>
                <strong>(iv)</strong> Trade secrets, know-how, inventions, research and development data, whether or not patentable
                or capable of registration as a design or trademark;
              </li>
              <li>
                <strong>(v)</strong> Marketing plans, sales strategies, product roadmaps, and unreleased product features or services;
              </li>
              <li>
                <strong>(vi)</strong> Personnel information, organisational structures, internal policies, and compensation
                structures;
              </li>
              <li>
                <strong>(vii)</strong> Any information marked or designated as &quot;Confidential,&quot; &quot;Proprietary,&quot; or with a similar
                legend, as well as information that a reasonable person would understand to be confidential given its nature
                and the circumstances of disclosure; and
              </li>
              <li>
                <strong>(viii)</strong> Any analyses, compilations, studies, notes, or other documents prepared by the Receiving
                Party that contain, reflect, or are derived from any of the foregoing.
              </li>
            </ul>
          </div>

          <p>
            <strong>1.2 &quot;Disclosing Party&quot;</strong> means the Party that discloses or makes available Confidential Information,
            which, save where the context requires otherwise, shall ordinarily be KavachX.
          </p>

          <p>
            <strong>1.3 &quot;Receiving Party&quot;</strong> means the Party that receives or has access to Confidential Information,
            which, save where the context requires otherwise, shall ordinarily be the Freelancer.
          </p>

          <p>
            <strong>1.4 &quot;Representatives&quot;</strong> means, in relation to a Party, its directors, officers, Freelancers,
            Employees, agents, advisors, and any other persons acting on its behalf, to the extent such persons are bound by
            confidentiality obligations no less protective than those set out in this Agreement.
          </p>
        </div>
      </KavachLetterhead>

      {/* ================= PAGE 3 (F NDA2) ================= */}
      <KavachLetterhead
        companyConfig={companyConfig}
        pageNumber={3}
        totalPages={4}
      >
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p>
            <strong>1.5 &quot;Term&quot;</strong> means the period during which this Agreement remains in force pursuant to
            Clause 6 (Term and Termination).
          </p>

          <div>
            <h2 className="font-bold text-black text-[11.5px] uppercase tracking-wide mb-[4px]">
              2. OBLIGATIONS OF THE RECEIVING PARTY
            </h2>

            <div className="space-y-[6px]">
              <p>
                <strong>2.1 Duty of Confidentiality.</strong> The Receiving Party shall hold all Confidential Information in
                strict confidence and shall not, directly or indirectly, disclose, publish, disseminate, or make available
                any Confidential Information to any third party without the prior written consent of the Disclosing Party,
                except as expressly permitted under this Agreement.
              </p>

              <p>
                <strong>2.2 Restriction on Use.</strong> The Receiving Party shall use the Confidential Information solely for
                the purpose of performing their duties or services for KavachX (&quot;Permitted Purpose&quot;) and for no other
                purpose whatsoever, including for their own benefit, commercial exploitation, or for the benefit of any third
                party.
              </p>

              <p>
                <strong>2.3 Standard of Care.</strong> The Receiving Party shall protect Confidential Information with at least
                the same degree of care that the Receiving Party exercises with respect to their own similar nature, and in no
                event less than a reasonable degree of care, including the implementation of appropriate administrative, physical,
                and technical safeguards.
              </p>

              <p>
                <strong>2.4 No Reverse Engineering.</strong> The Receiving Party shall not decompile, disassemble, or reverse
                engineer, or otherwise attempt to derive the composition or underlying information, structure, or ideas of any
                software, hardware, or other technology to which the Receiving Party has access.
              </p>

              <p>
                <strong>2.5 Restriction on Copying.</strong> The Receiving Party shall not copy, reproduce, store, or record
                any Confidential Information in any form or medium, in whole or in part, except to the extent reasonably
                necessary for the Permitted Purpose. All such copies, reproductions, and records shall remain subject to this
                Agreement.
              </p>

              <p>
                <strong>2.6 Limited Access.</strong> The Receiving Party shall not disclose Confidential Information to any other
                employees, officers, or Representatives of KavachX or third parties, except on a strict need-to-know basis
                for the Permitted Purpose and provided that any such persons are made aware of and agree to be bound by obligations
                no less restrictive than those herein.
              </p>

              <p>
                <strong>2.7 Notification of Unauthorised Disclosure.</strong> The Receiving Party shall immediately notify
                KavachX in writing upon becoming aware of any actual or suspected loss, unauthorised use, or theft of any
                Confidential Information and shall cooperate fully with KavachX in any investigation or remedial action
                arising therefrom.
              </p>

              <p>
                <strong>2.8 Return or Destruction of Materials.</strong> Immediately upon written request by KavachX, or upon
                the cessation of the Freelancer&apos;s engagement with KavachX for any reason, the Receiving Party shall, at
                KavachX&apos;s option, promptly return to KavachX or destroy all documents, materials, and other media
                containing Confidential Information.
              </p>
            </div>
          </div>
        </div>
      </KavachLetterhead>

      {/* ================= PAGE 4 (Execution & Signatures) ================= */}
      <KavachLetterhead
        companyConfig={companyConfig}
        pageNumber={4}
        totalPages={4}
      >
        <div className="space-y-[10px] text-left max-w-[517px] flex-1 flex flex-col justify-between">
          <div className="space-y-[9px]">
            <h2 className="font-bold text-black text-[11.5px] uppercase tracking-wide">
              3. GOVERNING LAW & DISPUTE RESOLUTION
            </h2>
            <p>
              This Agreement shall be governed by, and construed in accordance with, the substantive laws of India.
              The courts situated at Uttar Pradesh, India shall have exclusive jurisdiction over any disputes, claims,
              or controversies arising out of or relating to this Agreement.
            </p>

            <h2 className="font-bold text-black text-[11.5px] uppercase tracking-wide pt-2">
              4. REMEDIES & INJUNCTIVE RELIEF
            </h2>
            <p>
              The Receiving Party acknowledges that any breach or threatened breach of this Agreement may cause irreparable
              harm to KavachX for which monetary damages alone would be inadequate. Consequently, KavachX shall be entitled
              to seek specific performance, injunctive relief, or other equitable remedies in any court of competent jurisdiction
              without prejudice to any other rights or remedies available at law.
            </p>

            <h2 className="font-bold text-black text-[11.5px] uppercase tracking-wide pt-2">
              5. ENTIRE AGREEMENT & AMENDMENTS
            </h2>
            <p>
              This Agreement constitutes the entire understanding and agreement between the Parties concerning the subject
              matter hereof and supersedes all prior representations, negotiations, or agreements, whether oral or written.
              No amendment or modification to this Agreement shall be valid or binding unless made in writing and executed by
              duly authorized signatories of both Parties.
            </p>
          </div>

          {/* Execution & Signatures Block */}
          <div className="pt-4 border-t border-black/10 mt-auto">
            <p className="font-semibold text-black mb-3">
              IN WITNESS WHEREOF, the Parties have caused this Non-Disclosure and Confidentiality Agreement to be duly executed
              by their authorized representatives as of the Effective Date.
            </p>

            <div className="grid grid-cols-2 gap-8 pt-3">
              {/* Party 1: KavachX */}
              <div className="space-y-1 relative">
                <p className="font-bold text-black">For {companyName}</p>
                <div className="h-12 flex items-end relative">
                  {hasSignature ? (
                    // eslint-disable-next-html-link
                    <img
                      src={companyConfig.signeeSignatureUrl || "/certificate/sign.svg"}
                      alt="Authorized Signature"
                      className="max-h-11 object-contain"
                    />
                  ) : (
                    <div className="h-9 border-b border-black/40 w-36" />
                  )}
                  {hasStamp && (
                    <div className={`absolute -top-3 ${hasSignature ? "left-16" : "left-10"} pointer-events-none select-none z-20`}>
                      <OfficialCompanyStamp isPanther={false} />
                    </div>
                  )}
                </div>
                <p className="font-semibold text-black text-[10.5px]">{signeeName}</p>
                <p className="text-slate-600 text-[9.5px]">{signeeTitle}</p>
              </div>

              {/* Party 2: Freelancer */}
              <div className="space-y-1">
                <p className="font-bold text-black">For the Freelancer / Contractor</p>
                <div className="h-12 flex items-end">
                  <div className="h-9 border-b border-black/40 w-36" />
                </div>
                <p className="font-semibold text-black text-[10.5px]">{candidateName}</p>
                <p className="text-slate-600 text-[9.5px]">Independent Contractor / Receiving Party</p>
              </div>
            </div>
          </div>
        </div>
      </KavachLetterhead>
    </div>
  );
};
