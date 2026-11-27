import { TemplateDefinition } from "../types";

export const pantherFreelanceNda: TemplateDefinition = {
  type: "FREELANCE_NDA",
  title: "Freelance Confidentiality (NDA)",
  category: "Legal & Confidentiality",
  description: "Targeted non-disclosure agreement protecting staging environments, code repositories, and credentials for freelance specialists.",
  iconName: "FileKey",
  defaultClauses: [
    "Independent Consultant Scope: The Freelance Contractor is granted temporary, restricted access to Panthar InfoHub's development clusters solely for milestone execution.",
    "Prohibition of Code Extraction: Contractor is expressly prohibited from transferring company code, database dumps, or design assets onto private workstations or external storage media.",
    "Clean-Slate Development Guarantee: Contractor warrants that all code submitted is clean, original, and free from restrictive third-party open-source copyleft licenses (such as GPL/AGPL).",
    "Return & Certified Destruction of Data: On completion or termination of services, Contractor shall immediately certify the deletion of all local copies and cached data within 24 hours.",
    "Breach & Liquidated Damages: Unauthorized disclosure of Panthar InfoHub proprietary algorithms shall trigger statutory damages and immediate legal prosecution."
  ],
  sampleNotes: "Requires digital countersignature before granting remote git branch credentials.",
  recommendedCtcMode: "none",
  pageCount: 5,
};
