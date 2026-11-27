import { TemplateDefinition } from "../types";

export const pantherEmploymentOffer: TemplateDefinition = {
  type: "EMPLOYMENT_OFFER",
  title: "Employment Offer Letter",
  category: "Employment & HR",
  description: "Official executive offer letter with comprehensive compensation schedule, probation guidelines, and enterprise benefits.",
  iconName: "Briefcase",
  defaultClauses: [
    "You are required to maintain the confidentiality of all company data and information.",
    "Sharing or distributing any company-related data with external parties is strictly prohibited.",
    "Any breach of confidentiality will result in immediate termination and may lead to legal consequences.",
    "Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.",
    "Any misconduct or violation of these terms will be taken seriously."
  ],
  sampleNotes: "Please confirm your acceptance of these terms by replying to the attached email, signing and returning a copy.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
