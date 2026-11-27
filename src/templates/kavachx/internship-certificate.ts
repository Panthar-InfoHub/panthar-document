import { TemplateDefinition } from "../types";

export const kavachxInternshipCertificate: TemplateDefinition = {
  type: "INTERNSHIP_CERTIFICATE",
  title: "Internship Certificate & Offer",
  category: "Policy & Verification",
  description: "Formal letter confirming internship tenure, assigned technical mentors, monthly stipend, and completion certification.",
  iconName: "GraduationCap",
  defaultClauses: [
    "Internship Appointment: We are pleased to induct you as a Software Engineering Intern at KavachX Tech for the specified training and development duration.",
    "Mentorship & Sprint Work: You will collaborate directly with our engineering teams under designated senior mentors on production-grade systems.",
    "Stipend & Learning Resources: You will receive a monthly training stipend as specified, alongside access to development subscriptions and learning environments.",
    "Evaluation & Future Conversion: Your technical acumen, punctuality, and initiative will be continuously evaluated, with exceptional performance eligible for full-time pre-placement offers.",
    "Completion Certification: Upon successful conclusion and project sign-off, an official accredited Internship Completion Certificate will be conferred."
  ],
  sampleNotes: "We welcome you to our engineering intern program and look forward to your impactful contributions.",
  recommendedCtcMode: "monthly",
  pageCount: 1,
};
