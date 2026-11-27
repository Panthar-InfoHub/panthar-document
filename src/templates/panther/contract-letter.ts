import { TemplateDefinition } from "../types";

export const pantherContractLetter: TemplateDefinition = {
  type: "CONTRACT_LETTER",
  title: "Contract Agreement Letter",
  category: "Contracts & Freelance",
  description: "Fixed-term corporate engagement contract defining deliverable SLAs, retainership disbursement, and project governance.",
  iconName: "FileCheck",
  defaultClauses: [
    "Engagement Purpose: Panthar InfoHub Pvt. Ltd. hereby engages the Service Provider to execute project tasks and professional services as detailed in the technical charter.",
    "Deliverable Standards & SLAs: Services rendered must satisfy Panthar InfoHub's rigorous enterprise quality metrics, uptime SLAs, and architectural guidelines.",
    "Retainer & Invoicing Terms: Monthly retainership and milestone disbursements shall be released within 30 days of receipt of verified commercial tax invoices.",
    "Autonomous Status: The Service Provider functions strictly as an independent contractor, with no authorization to incur debt or bind Panthar InfoHub to third parties.",
    "Information Security: Absolute confidentiality regarding Panthar InfoHub's corporate clients, proprietary workflows, and data pipelines must be observed."
  ],
  sampleNotes: "Subject to bilateral execution and registration within Panthar InfoHub Vendor Management Systems.",
  recommendedCtcMode: "none",
  pageCount: 4,
};
