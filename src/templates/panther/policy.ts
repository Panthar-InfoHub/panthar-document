import { TemplateDefinition } from "../types";

export const pantherPolicyLetter: TemplateDefinition = {
  type: "POLICY_LETTER",
  title: "Travel Allowance (TA) Policy",
  category: "Policy & Verification",
  description: "Official internship travel allowance policy letter defining daily TA reimbursement rates, attendance prerequisites, and deduction rules.",
  iconName: "ShieldAlert",
  defaultClauses: [
    "Enterprise Security Guidelines: Employees must adhere to Panthar InfoHub's SOC-2 compliant cybersecurity practices, including multi-factor authentication and strict prohibition of unauthorized file sharing.",
    "Prevention of Sexual Harassment (POSH): Panthar InfoHub strictly enforces an abuse-free, non-hostile workplace under the POSH Act, with an Internal Complaints Committee (ICC) available 24/7.",
    "Confidentiality & Client Data Security: Strict compliance with client privacy covenants and NDAs is mandatory; breach will result in immediate termination and legal action.",
    "Professional Integrity & Moonlighting: Full-time employees are prohibited from engaging in commercial freelancing, moonlighting, or conflicting outside business interests.",
    "Corporate Communications: Only authorized spokespersons may communicate corporate information or public statements regarding Panthar InfoHub on social or news media."
  ],
  sampleNotes: "Mandatory corporate policy compliance acknowledgment required for all active associates.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
