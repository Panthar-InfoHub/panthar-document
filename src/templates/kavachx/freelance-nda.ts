import { TemplateDefinition } from "../types";

export const kavachxFreelanceNda: TemplateDefinition = {
  type: "FREELANCE_NDA",
  title: "Freelance Confidentiality (NDA)",
  category: "Legal & Confidentiality",
  description: "Specialized non-disclosure agreement protecting source code, staging access, and sprint deliverables for freelance contributors.",
  iconName: "FileKey",
  defaultClauses: [
    "External Contributor Scope: The Freelance Contributor is granted restricted, auditable access to KavachX Tech development branches strictly for executing assigned task milestones.",
    "Prohibition of Local Duplication: Freelancer shall not clone, backup, or mirror company repositories or customer datasets onto unauthorized personal drives or third-party cloud lockers.",
    "Clean-Room Development: Freelancer warrants that all code produced is original, unencumbered by conflicting third-party NDA obligations or restrictive licenses.",
    "Immediate Revocation & Data Deletion: Upon completion of deliverables, Freelancer agrees to immediately delete all local scratch workspaces and certify complete destruction.",
    "Remedies for Breach: Any unauthorized leak of source code or API keys shall be subject to legal prosecution and statutory damage claims under applicable cyber law."
  ],
  sampleNotes: "Must be digitally acknowledged and counter-signed before sharing GitHub/GitLab repository access.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
