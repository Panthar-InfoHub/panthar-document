import { TemplateDefinition } from "../types";

export const kavachxNda: TemplateDefinition = {
  type: "NDA",
  title: "Non-Disclosure Agreement (NDA)",
  category: "Legal & Confidentiality",
  description: "Comprehensive corporate confidentiality agreement protecting proprietary code, trade secrets, data, and client info.",
  iconName: "ShieldLock",
  defaultClauses: [
    "Definition of Confidential Information: Includes all technical algorithms, proprietary cryptography, infrastructure architecture, customer records, and financial models disclosed by KavachX Tech.",
    "Non-Disclosure Obligations: The Recipient shall exercise the highest standard of care to prevent unauthorized dissemination, reverse-engineering, or publication of Confidential Information.",
    "Permitted Disclosures: Disclosure is only allowed to designated internal personnel on a strict 'need-to-know' basis who are bound by equivalent confidentiality obligations.",
    "Term & Survival: The confidentiality covenants herein shall remain binding throughout the engagement and survive for a period of 5 years following termination of association.",
    "Injunctive Relief: A breach of confidentiality cannot be remedied solely by monetary damages; KavachX Tech shall be entitled to seek immediate injunctive relief."
  ],
  sampleNotes: "Legally enforceable bilateral non-disclosure deed. Governed by the jurisdiction of Courts in New Delhi.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
