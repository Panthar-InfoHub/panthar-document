"use client";

import React from "react";
import { DocumentData, CompanyConfig } from "@/types/document";
import { DocumentPageShell } from "@/components/shared/DocumentPageShell";
import { OfficialCompanyStamp } from "@/components/shared/OfficialCompanyStamp";
import { splitEmploymentOfferContent } from "@/lib/paginationHelper";

interface PantharFreelanceContractFormatProps {
  documentData: DocumentData;
  companyConfig: CompanyConfig;
}

const FONT_INTER = "var(--font-inter), 'Inter', sans-serif";

export const PantharFreelanceContractFormat: React.FC<PantharFreelanceContractFormatProps> = ({
  documentData,
  companyConfig,
}) => {
  const effectiveDate = documentData.issueDate || "13th October 2026";
  const candidateName = documentData.candidateName || "Mohd. Anas";
  const candidateEmail = documentData.candidateEmail || "anasmd786@gmail.com";
  const candidatePhone = documentData.candidatePhone || "9170005929";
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
  const companyAddress =
    companyConfig?.address ||
    (isPanther
      ? "3rd Floor, BK Tower, Nandanpura Road, Jhansi, UP 284003"
      : "215, Nainagarh Nagra Jhansi, UP");
  const companyEmail =
    companyConfig?.email ||
    (isPanther ? "connect@pantharinfohub.com" : "kavachx.io@gmail.com");

  const isBlankMode = documentData.employmentContentMode === "blank";

  // Reusable page wrapper ensuring exact 595px x 842px dimensions
  const FContractPage = ({
    children,
    pageNumber,
    totalPages = 8,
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
            <FContractPage key={pageNum} pageNumber={pageNum} totalPages={pages.length}>
              <div className="flex-1 flex flex-col justify-start">
                <div
                  className="tiptap-rendered-content max-w-none text-black leading-[1.38]"
                  dangerouslySetInnerHTML={{ __html: pageHtml }}
                />
              </div>
            </FContractPage>
          );
        })}
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center">
      {/* ================= PAGE 1 (c1) ================= */}
      <FContractPage pageNumber={1}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          {/* Top-right Date */}
          <div className="text-right pt-[1px] pb-[1px]">
            <p className="text-[10px] text-black">
              <strong>Date:</strong> {effectiveDate}
            </p>
          </div>

          {/* Title Header */}
          <div className="space-y-[1px]">
            <p className="font-bold uppercase text-[11px] text-black">PANTHAR INFOHUB</p>
            <p className="font-bold uppercase text-black tracking-tight">
              FREELANCER ENGAGEMENT & SERVICE AGREEMENT
            </p>
            <p className="font-bold text-[11px] text-black pt-[1px]">
              CONFIDENTIAL Business Document
            </p>
          </div>

          <p className="text-left leading-[1.45] pt-[1px]">
            This Freelancer Engagement & Service Agreement (&quot;Agreement&quot;) is executed on <span className="font-medium">{effectiveDate}</span> between the following parties:
          </p>

          {/* Section 1 */}
          <div className="space-y-[2px] pt-[2px]">
            <p className="font-bold uppercase text-black">1. COMPANY DETAILS</p>
            <p className="text-black leading-tight">{companyName}</p>
            <p className="text-black leading-tight">Business Address: {companyAddress}</p>
            <p className="text-black leading-tight">Authorized Representative: {signeeName} ({signeeTitle})</p>
            <p className="text-black leading-tight">Email: {companyEmail}</p>
            <p className="text-black/85 leading-snug pt-[1px]">
              Hereinafter referred to as the &quot;Company&quot;, which expression shall include its lawful successors and permitted assigns.
            </p>
          </div>

          {/* Section 2 */}
          <div className="space-y-[2px] pt-[2px]">
            <p className="font-bold uppercase text-black">2. FREELANCER DETAILS</p>
            <p className="text-black leading-tight">Full Name: {candidateName}</p>
            <p className="text-black leading-tight">Email: {candidateEmail}</p>
            <p className="text-black leading-tight">Phone: {candidatePhone}</p>
            <p className="text-black leading-tight">Role: {role}</p>
            <p className="text-black/85 leading-snug pt-[1px]">
              Hereinafter referred to as the &quot;Freelancer&quot;.
            </p>
            <p className="text-black/85 leading-snug">
              The Company and the Freelancer shall collectively be referred to as the &quot;Parties&quot;.
            </p>
          </div>

          {/* Section 3 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">3. APPOINTMENT AND NATURE OF ENGAGEMENT</p>
            <p className="text-left leading-[1.45]">
              <strong>3.1.</strong> The Company hereby engages the Freelancer to provide the services specified in this Agreement or in an approved written project assignment.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>3.2.</strong> The Freelancer accepts the engagement and agrees to perform the assigned services with reasonable skill, care, professionalism, confidentiality, and diligence.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 2 (c2) ================= */}
      <FContractPage pageNumber={2}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45]">
            <strong>3.3.</strong> The Freelancer shall act as an independent service provider and shall not represent themselves as an employee, partner, director, or authorized representative of the Company.
          </p>
          <p className="text-left leading-[1.45]">
            <strong>3.4.</strong> This Agreement does not guarantee any minimum number of assignments, projects, working hours, or earnings.
          </p>
          <p className="text-left leading-[1.45]">
            <strong>3.5.</strong> The Freelancer shall not enter into contracts, make financial commitments, provide guarantees, or make representations on behalf of the Company without prior written authorization.
          </p>

          {/* Section 4 */}
          <div className="space-y-[3px] pt-[3px]">
            <p className="font-bold uppercase text-black">4. SCOPE OF WORK AND DELIVERABLES</p>
            <p className="text-left leading-[1.45]">
              <strong>4.1.</strong> The Freelancer shall perform the tasks, services, and deliverables assigned by the Company in writing.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>4.2.</strong> The Freelancer shall comply with the agreed specifications, quality requirements, deadlines, and reasonable project-related instructions.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>4.3.</strong> The Freelancer shall not materially change the project scope, outsource work, or incur expenses on behalf of the Company without prior written approval.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>4.4.</strong> Any additional work or changes to the original scope must be approved in writing, including any revised fees or deadlines.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>4.5.</strong> The Freelancer shall promptly inform the Company of any issue that could affect delivery, quality, security, or client commitments.
            </p>
          </div>

          {/* Section 5 */}
          <div className="space-y-[3px] pt-[3px]">
            <p className="font-bold uppercase text-black">5. FEES AND PAYMENT CONDITIONS</p>
            <p className="text-left leading-[1.45]">
              <strong>5.1.</strong> The Freelancer shall be paid according to the rates, milestones, or fees agreed in writing in the applicable project assignment.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>5.2.</strong> Payment shall be conditional upon submission of the relevant invoice, completion of the agreed milestone, and compliance with the agreed deliverable requirements.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>5.3.</strong> The Company may review submitted work and request reasonable corrections where deliverables materially fail to meet the agreed specifications.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>5.4.</strong> The Company shall communicate material deficiencies within a reasonable review period. The Freelancer shall correct such deficiencies within the agreed scope without additional charges.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>5.5.</strong> The Company shall pay undisputed amounts within the agreed payment period. It may withhold a genuinely disputed portion of an invoice while the dispute is being resolved, but shall not arbitrarily withhold unrelated or undisputed amounts.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>5.6.</strong> Additional expenses shall be reimbursable only if approved in writing by the Company before they are incurred and supported by reasonable documentation.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 3 (c3) ================= */}
      <FContractPage pageNumber={3}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45]">
            <strong>5.7.</strong> Each Party shall comply with applicable tax obligations, including GST and tax deduction at source (TDS), where applicable under Indian law.
          </p>

          {/* Section 6 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">6. DEADLINES AND PERFORMANCE</p>
            <p className="text-left leading-[1.45]">
              <strong>6.1.</strong> The Freelancer shall complete assigned work by the deadlines agreed in writing.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>6.2.</strong> The Freelancer shall provide reasonable progress updates and respond to project-related communications within the agreed communication schedule.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>6.3.</strong> If the Freelancer anticipates a delay, the Freelancer must notify the Company promptly, explain the reason, and provide a revised completion date.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>6.4.</strong> Repeated unjustified delays, abandonment of assigned work, or persistent failure to meet agreed specifications may constitute a material breach of this Agreement.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>6.5.</strong> Where delays result from the Company&apos;s failure to provide necessary information, access, materials, or approvals, the affected deadlines shall be reasonably adjusted.
            </p>
          </div>

          {/* Section 7 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">7. CONFIDENTIALITY AND NON-DISCLOSURE</p>
            <p className="text-left leading-[1.45]">
              <strong>7.1.</strong> All non-public information concerning the Company, its clients, operations, pricing, proposals, revenue, business strategies, systems, credentials, and projects shall be treated as confidential.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.2.</strong> The Freelancer shall not disclose, publish, sell, transfer, copy for unrelated purposes, or misuse confidential information without the Company&apos;s prior written authorization.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.3.</strong> The Freelancer shall use confidential information solely for performing the authorized services.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.4.</strong> The Freelancer shall not share company files, client information, access credentials, source code, or internal communications with unauthorized persons.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.5.</strong> The Freelancer shall implement reasonable security measures to protect confidential information and immediately notify the Company of any suspected unauthorized access, loss, disclosure, or misuse.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.6.</strong> Upon request or termination, the Freelancer shall return or securely delete confidential information, subject to applicable legal retention requirements.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.7.</strong> These obligations shall continue for three years after termination, except for trade secrets and information that remains legally protected, which shall remain protected for as long as required by applicable law.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>7.8.</strong> Confidentiality obligations shall not apply to information lawfully available to the public, independently developed without using confidential information, or lawfully received without a duty of confidentiality.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 4 (c4) ================= */}
      <FContractPage pageNumber={4}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          {/* Section 8 */}
          <div className="space-y-[3px]">
            <p className="font-bold uppercase text-black">8. INTELLECTUAL PROPERTY AND OWNERSHIP</p>
            <p className="text-left leading-[1.45]">
              <strong>8.1.</strong> All original deliverables specifically created for the Company under an approved assignment, including designs, software, source code, documents, graphics, reports, website components, content, and other project materials, shall be subject to the ownership and assignment provisions of this clause.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.2.</strong> To the extent permitted by applicable law, upon payment of the agreed fees for the relevant deliverables, the Freelancer hereby assigns to the Company all transferable rights, title, and interest in those deliverables, including the applicable copyright and other intellectual property rights, for the full period of protection and worldwide, to the extent those rights can lawfully be assigned.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.3.</strong> The Freelancer shall sign reasonable additional documents required to give effect to the assignment.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.4.</strong> The Freelancer shall disclose any pre-existing tools, templates, software, libraries, or third-party materials incorporated into the deliverables. Such pre-existing materials shall not automatically become the Company&apos;s property.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.5.</strong> Where pre-existing freelance materials are incorporated into a deliverable, the Freelancer grants the Company a perpetual, worldwide, royalty-free license to use, reproduce, modify, maintain, and commercially exploit those materials as reasonably necessary to use the deliverable, subject to the applicable licence or assignment.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.6.</strong> The Freelancer shall not knowingly submit plagiarized, unlawfully obtained, or infringing material.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>8.7.</strong> The Freelancer shall not resell, publish, distribute, or reuse Company-owned deliverables or confidential project materials without prior written permission, except where expressly permitted by the applicable license or assignment.
            </p>
          </div>

          {/* Section 9 */}
          <div className="space-y-[3px] pt-[3px]">
            <p className="font-bold uppercase text-black">9. COMPANY CLIENTS AND BUSINESS INFORMATION</p>
            <p className="text-left leading-[1.45]">
              <strong>9.1.</strong> The Freelancer acknowledges that client details, project information, proposals, pricing, requirements, and introductions obtained through the Company may constitute confidential business information.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>9.2.</strong> The Freelancer shall not misuse such information to divert an active Company project, misrepresent the Company&apos;s role, or improperly obtain a business advantage at the Company&apos;s expense.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>9.3.</strong> The Freelancer shall not make unauthorized commitments to the Company&apos;s clients or represent that the Freelancer has authority to negotiate or change Company contracts.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>9.4.</strong> Any client communication concerning pricing, scope changes, contracts, refunds, or other material commercial matters shall be handled according to the Company&apos;s written instructions.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 5 (c5) ================= */}
      <FContractPage pageNumber={5}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45]">
            <strong>9.5.</strong> Nothing in this clause prohibits lawful independent business activities or imposes a blanket post-termination restraint of trade. Any additional client non-solicitation arrangement must be separately reviewed for enforceability under Indian law.
          </p>

          {/* Section 10 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">10. DATA PROTECTION AND SECURITY</p>
            <p className="text-left leading-[1.45]">
              <strong>10.1.</strong> The Freelancer shall access Company and client data only to the extent necessary for the assigned services.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>10.2.</strong> The Freelancer shall not sell, disclose, transfer, or use personal data for unauthorized purposes.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>10.3.</strong> The Freelancer shall protect passwords, authentication codes, project repositories, client files, and other access credentials.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>10.4.</strong> The Freelancer shall not install unauthorized software, introduce malicious code, or knowingly compromise Company systems.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>10.5.</strong> Any actual or suspected security incident involving Company or client data must be reported to the Company promptly.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>10.6.</strong> The Freelancer shall comply with applicable Indian data protection and cybersecurity laws and any reasonable written security instructions supplied by the Company.
            </p>
          </div>

          {/* Section 11 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">11. SUBCONTRACTING AND DELEGATION</p>
            <p className="text-left leading-[1.45]">
              <strong>11.1.</strong> The Freelancer shall not delegate or subcontract material work involving Company clients, confidential information, personal data, or intellectual property without the Company&apos;s prior written approval.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>11.2.</strong> If subcontracting is approved, the Freelancer shall ensure that the subcontractor is bound by suitable confidentiality, security, and intellectual property obligations.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>11.3.</strong> The Freelancer remains responsible for the agreed services and deliverables, subject to applicable law and the terms of this Agreement.
            </p>
          </div>

          {/* Section 12 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">12. REPRESENTATIONS AND UNDERTAKINGS</p>
            <p className="text-left leading-[1.45]">The Freelancer represents and agrees that:</p>
            <p className="text-left leading-[1.45]"><strong>a.</strong> They have the skills and authority necessary to perform the assigned services.</p>
            <p className="text-left leading-[1.45]"><strong>b.</strong> They will perform the work professionally and in accordance with the agreed requirements.</p>
            <p className="text-left leading-[1.45]"><strong>c.</strong> They will not knowingly infringe third-party intellectual property rights.</p>
            <p className="text-left leading-[1.45]"><strong>d.</strong> They will not misuse Company or client information.</p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 6 (c6) ================= */}
      <FContractPage pageNumber={6}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45]"><strong>e.</strong> They will disclose any material conflict of interest affecting the assignment.</p>
          <p className="text-left leading-[1.45]"><strong>f.</strong> They will comply with applicable laws and reasonable project-related security requirements.</p>
          <p className="text-left leading-[1.45]"><strong>g.</strong> They will not falsify work records, invoices, deliverables, or project status reports.</p>

          {/* Section 13 */}
          <div className="space-y-[3px] pt-[3px]">
            <p className="font-bold uppercase text-black">13. BREACH AND REMEDIES</p>
            <p className="text-left leading-[1.45]">
              <strong>13.1.</strong> A material breach includes unauthorized disclosure of confidential information, deliberate misuse of client data, infringement of intellectual property rights, fraud, unauthorized subcontracting in breach of Clause 11, abandonment of work, or repeated material failure to meet agreed obligations.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>13.2.</strong> Where a breach can reasonably be remedied, the Company may issue written notice allowing the Freelancer seven days to correct it, unless another period is agreed in writing.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>13.3.</strong> Where a breach causes urgent risk to data, systems, clients, confidential information, or legal interests, the Company may immediately suspend relevant access or assignments and take reasonable protective measures.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>13.4.</strong> The Company may seek appropriate legal remedies, including recovery of proven losses, injunctive relief where available, or termination in accordance with this Agreement.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>13.5.</strong> Any claim for damages or compensation shall be subject to applicable law, proof of the relevant loss, where required, and reasonable mitigation. No automatic penalty shall apply unless lawfully agreed and enforceable.
            </p>
          </div>

          {/* Section 14 */}
          <div className="space-y-[3px] pt-[3px]">
            <p className="font-bold uppercase text-black">14. TERM AND TERMINATION</p>
            <p className="text-left leading-[1.45]">
              <strong>14.1.</strong> This Agreement shall commence and continue until the completion of the agreed engagement, unless terminated earlier.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>14.2.</strong> Either Party may terminate this Agreement by giving fifteen days&apos; written notice.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>14.3.</strong> The Company may terminate the Agreement immediately by written notice where legally justified by fraud, serious misconduct, a material confidentiality breach, deliberate data misuse, or another material breach that warrants immediate termination.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>14.4.</strong> For other remediable material breaches, the Company may terminate the Agreement if the Freelancer fails to remedy the breach within the applicable cure period.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>14.5.</strong> Upon termination, the Freelancer shall:
            </p>
            <p className="text-left leading-[1.45] pl-3">
              <strong>a.</strong> Stop performing terminated assignments, except for any agreed transition work.
            </p>
            <p className="text-left leading-[1.45] pl-3">
              <strong>b.</strong> Hand over completed deliverables and any paid-for work in progress in accordance with the agreed payment arrangements.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 7 (c7) ================= */}
      <FContractPage pageNumber={7}>
        <div className="space-y-[8px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45] pl-3">
            <strong>c.</strong> Return Company property, documents, equipment, and access credentials.
          </p>
          <p className="text-left leading-[1.45] pl-3">
            <strong>d.</strong> Revoke or cease using Company system access as directed.
          </p>
          <p className="text-left leading-[1.45] pl-3">
            <strong>e.</strong> Return or securely delete confidential information, subject to legal retention requirements.
          </p>
          <p className="text-left leading-[1.45]">
            <strong>14.6.</strong> The Company shall pay undisputed fees earned for services properly performed up to the termination date, in accordance with the agreed payment terms. Any advance payments relating to unperformed services shall be reconciled fairly.
          </p>
          <p className="text-left leading-[1.45]">
            <strong>14.7.</strong> Termination shall not extinguish accrued rights or obligations that are intended to survive, including confidentiality, intellectual property, data protection, and payment obligations.
          </p>

          {/* Section 15 */}
          <div className="space-y-[3px] pt-[2px]">
            <p className="font-bold uppercase text-black">15. INDEMNITY AND LIABILITY</p>
            <p className="text-left leading-[1.45]">
              <strong>15.1.</strong> Each Party shall be responsible for its own acts, omissions, and contractual breaches.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>15.2.</strong> To the extent permitted by law, the Freelancer shall indemnify the Company against third-party claims and direct losses arising from the Freelancer&apos;s proven infringement of third-party intellectual property rights, fraud, willful misconduct, or material breach of confidentiality, subject to appropriate notice and reasonable claim handling procedures.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>15.3.</strong> The Company shall be responsible for the lawfulness of materials and instructions it supplies, except to the extent the Freelancer independently causes the relevant infringement or breach.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>15.4.</strong> Neither Party shall be liable for indirect or consequential losses to the extent such exclusion is enforceable under applicable law.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>15.5.</strong> Any agreed financial cap on liability shall be expressly stated in the relevant project assignment. No additional cap or unlimited penalty shall be implied solely from this Agreement.
            </p>
          </div>

          {/* Section 16 */}
          <div className="space-y-[2px] pt-[2px]">
            <p className="font-bold uppercase text-black">16. FORCE MAJEURE</p>
            <p className="text-left leading-[1.45]">
              Neither Party shall be liable for a delay caused by circumstances beyond its reasonable control, provided the affected Party promptly informs the other and takes reasonable steps to mitigate the impact. If the disruption continues for more than thirty days, either Party may terminate the affected assignment by written notice, subject to settlement of accrued payment and handover obligations.
            </p>
          </div>

          {/* Section 17 */}
          <div className="space-y-[2px] pt-[2px]">
            <p className="font-bold uppercase text-black">17. GOVERNING LAW AND DISPUTE RESOLUTION</p>
            <p className="text-left leading-[1.45]">
              <strong>17.1.</strong> This Agreement shall be governed by the laws of India.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>17.2.</strong> The Parties shall first attempt to resolve disputes through good-faith discussions within thirty days of written notice of the dispute.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>17.3.</strong> If the dispute remains unresolved, either Party may pursue remedies before the competent courts or through another dispute-resolution procedure mutually agreed in writing.
            </p>
          </div>
        </div>
      </FContractPage>

      {/* ================= PAGE 8 (c8) ================= */}
      <FContractPage pageNumber={8}>
        <div className="space-y-[10px] text-left max-w-[517px]">
          <p className="text-left leading-[1.45]">
            <strong>17.4.</strong> Subject to applicable law, the competent courts at [City, State, India] shall have jurisdiction over disputes arising from this Agreement.
          </p>

          {/* Section 18 */}
          <div className="space-y-[2px] pt-[1px]">
            <p className="font-bold uppercase text-black">18. GENERAL TERMS</p>
            <p className="text-left leading-[1.45]">
              <strong>18.1.</strong> This Agreement and its written project assignments constitute the entire agreement between the Parties regarding the services covered.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>18.2.</strong> Any amendment must be made in writing and accepted by both Parties.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>18.3.</strong> If any provision is found unenforceable, the remaining provisions shall continue to the extent permitted by law.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>18.4.</strong> A waiver of any right must be expressly made in writing.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>18.5.</strong> This Agreement may be signed in counterparts or through legally valid electronic signatures.
            </p>
            <p className="text-left leading-[1.45]">
              <strong>18.6.</strong> The Parties confirm that they have read and understood the terms and have had the opportunity to seek independent legal advice.
            </p>
          </div>

          {/* Schedule A */}
          <div className="pt-[4px] space-y-[2px]">
            <p className="font-bold uppercase text-black">SCHEDULE A — PROJECT DETAILS</p>
            <p className="text-black">Company: {companyName}</p>
            <p className="text-black">Freelancer: {candidateName}</p>
          </div>

          {/* Signatures Block */}
          <div className="pt-[6px] space-y-[8px]">
            <p className="font-bold uppercase text-black">SIGNATURES</p>

            {/* Grid */}
            <div className="grid grid-cols-2 gap-8 pt-[6px] relative">
              {/* Left: Company (Panthar / KavachX) */}
              <div className="space-y-[3px] relative">
                <p className="text-black">For and on behalf of {companyName}</p>
                <p className="text-black pt-[2px]">Authorized Representative: <span className="font-semibold">{signeeName}</span></p>
                <p className="text-black">Designation: <span className="font-semibold">{signeeTitle}</span></p>
                <div className="pt-[2px] relative">
                  <p className="text-black">Signature: <span className="font-mono text-black/40">______________________</span></p>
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
                <p className="text-black pt-[1px]">Date: <span className="font-semibold">{effectiveDate}</span></p>
              </div>

              {/* Right: Freelancer */}
              <div className="space-y-[3px]">
                <p className="font-bold text-black uppercase">Freelancer</p>
                <p className="text-black pt-[2px]">Full Name: <span className="font-semibold">{candidateName}</span></p>
                <p className="pt-[14px] text-black">Signature: <span className="font-mono text-black/40">______________________</span></p>
                <p className="text-black pt-[1px]">Date: <span className="font-mono text-black/40">__________________________</span></p>
              </div>
            </div>
          </div>
        </div>
      </FContractPage>
    </div>
  );
};
