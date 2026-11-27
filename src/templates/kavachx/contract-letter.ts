import { TemplateDefinition } from "../types";

export const kavachxContractLetter: TemplateDefinition = {
  type: "CONTRACT_LETTER",
  title: "Contract Agreement Letter",
  category: "Contracts & Freelance",
  description: "Fixed-term corporate service agreement defining project milestones, retainership fees, and service standards.",
  iconName: "FileCheck",
  defaultClauses: [
    "Engagement Scope: The Contractor is engaged by KavachX Tech to provide specialized technology engineering, architecture consulting, and product delivery services.",
    "Contract Term & Schedule: This agreement is effective from the start date for the designated contract duration, subject to satisfactory completion of technical milestones.",
    "Compensation & Invoicing: In consideration of services rendered, KavachX Tech agrees to remit agreed fees upon receipt and technical approval of verified service invoices.",
    "Independent Contractor Status: Nothing in this agreement constitutes an employer-employee relationship, partnership, or joint venture between the parties.",
    "Confidentiality & Code Governance: Contractor shall maintain strict confidentiality over all client data, private keys, source code repositories, and technical blueprints."
  ],
  sampleNotes: "Contract is subject to bilateral execution and submission of corporate verification documents.",
  recommendedCtcMode: "annual",
  pageCount: 1,
};
