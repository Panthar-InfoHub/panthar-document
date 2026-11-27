import { TemplateDefinition } from "../types";

export const pantherOfferLetter: TemplateDefinition = {
  type: "OFFER_LETTER",
  title: "Offer Letter",
  category: "Employment & HR",
  description: "Official executive offer letter confirming appointment, joining schedule, and onboarding verification.",
  iconName: "Briefcase",
  defaultClauses: [
    "You are required to maintain the confidentiality of all company data and information.",
    "Sharing or distributing any company-related data with external parties is strictly prohibited.",
    "Any breach of confidentiality will result in immediate termination and may lead to legal consequences.",
    "Upholding the dignity of the organization and adhering to its policies and procedures is mandatory.",
    "Any misconduct or violation of these terms will be taken seriously."
  ],
  sampleNotes: "Please sign and return this offer letter to confirm your acceptance.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
