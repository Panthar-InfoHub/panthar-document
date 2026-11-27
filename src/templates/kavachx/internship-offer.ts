import { TemplateDefinition } from "../types";

export const kavachxInternshipOffer: TemplateDefinition = {
  type: "INTERNSHIP_OFFER",
  title: "Internship Offer Letter",
  category: "Employment & HR",
  description: "Official internship joining confirmation letter with custom terms, dynamic compensation structure (Unpaid, TA, or Monthly Stipend), and confidentiality obligations.",
  iconName: "GraduationCap",
  defaultClauses: [
    "Internship Period: The duration of your internship is 3 months, starting from the joining date.",
    "Role: Designee will serve in their assigned intern capacity.",
    "Compensation: As specified in the terms (Unpaid, Travel Allowance TA basis, or Monthly Stipend).",
    "Confidentiality: You are required to maintain the confidentiality of all company data and information. Sharing or distributing any company-related data with external parties is strictly prohibited. Any breach will result in immediate termination.",
    "Professional Conduct: Upholding the dignity of the organization and adhering to its policies and procedures is mandatory. Any misconduct or violation of these terms will be taken seriously."
  ],
  sampleNotes: "We request you to confirm your acceptance of these terms by replying to the attached email both signing and returning a copy of this letter.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
