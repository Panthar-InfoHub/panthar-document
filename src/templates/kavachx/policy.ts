import { TemplateDefinition } from "../types";

export const kavachxPolicyLetter: TemplateDefinition = {
  type: "POLICY_LETTER",
  title: "Company Policy & Code of Conduct",
  category: "Policy & Verification",
  description: "Corporate policy handbook acknowledgment covering cybersecurity, compliance, zero-trust rules, and ethics.",
  iconName: "ShieldAlert",
  defaultClauses: [
    "Information Security Protocol: Strict zero-trust security principles must be observed. Unauthorized copying of codebase, export of databases, or sharing of credentials is grounds for immediate summary dismissal.",
    "Hardware & Asset Usage: All workstations, servers, and computing infrastructure provided by KavachX Tech are strictly for authorized official engineering usage.",
    "Workplace Harassment & POSH Compliance: KavachX Tech maintains zero tolerance towards workplace harassment, discrimination, or abusive conduct, ensuring equal dignity for all employees.",
    "Conflict of Interest: Employees shall not engage in secondary employment, consulting, or moonlighting activities with competing technology entities during their tenure.",
    "Data Protection & Client Privacy: Complete compliance with global data protection laws (including GDPR and Indian DPDP Act) is mandatory across all projects."
  ],
  sampleNotes: "All personnel must sign acknowledgment of the company policy guidelines upon joining.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
