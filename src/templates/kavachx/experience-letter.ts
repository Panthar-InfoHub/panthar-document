import { TemplateDefinition } from "../types";

export const kavachxExperienceLetter: TemplateDefinition = {
  type: "EXPERIENCE_LETTER",
  title: "Experience & Relieving Certificate",
  category: "Policy & Verification",
  description: "Official certificate validating candidate tenure, designation, professional conduct, and formal discharge from duties.",
  iconName: "Award",
  defaultClauses: [
    "Service Tenure & Verification: This is to certify that the employee was associated with KavachX Tech in an official professional capacity for their specified tenure.",
    "Role & Conduct: During their employment, they exhibited exceptional professionalism, strong technical discipline, commitment, and adherence to company ethics.",
    "Relieving Confirmation: The employee has handed over all company assets, proprietary codebases, access tokens, and project documentation, and stands formally relieved from all obligations.",
    "No Dues & Good Standing: All financial settlements, pending reimbursements, and dues have been audited, settled in full, and closed to mutual satisfaction.",
    "Future Outlook: We appreciate their valuable contributions to our engineering milestones and wish them great success in their prospective career endeavors."
  ],
  sampleNotes: "This certificate is officially signed, stamped, and cataloged with a cryptographic audit reference.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
