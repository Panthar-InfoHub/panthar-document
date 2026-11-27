import { TemplateDefinition } from "../types";

export const kavachxEmploymentOffer: TemplateDefinition = {
  type: "EMPLOYMENT_OFFER",
  title: "Employment Offer Letter",
  category: "Employment & HR",
  description: "Standard full-time employment offer with compensation breakdown, probation rules, and organizational perks.",
  iconName: "Briefcase",
  defaultClauses: [
    "Appointment & Designation: We are pleased to offer you regular full-time employment at KavachX Tech in the specified role, reporting to designated leadership.",
    "Probation Period: You will be subject to a probationary assessment period of 3 months from your Joining Date. Upon satisfactory performance review, your appointment will be formally confirmed.",
    "Notice Period & Separation: During or after probation, either party may terminate the employment relationship by providing 30 days written notice or gross salary in lieu thereof.",
    "Compensation & Tax Compliance: Remuneration is subject to applicable statutory deductions, provident fund contributions, professional taxes, and withholding regulations.",
    "Confidentiality & Code of Conduct: You agree to strictly abide by KavachX Tech's information security policies, zero-trust infrastructure guidelines, and anti-bribery standards."
  ],
  sampleNotes: "Please sign and return the duplicate copy of this letter within 5 working days as formal acceptance.",
  recommendedCtcMode: "annual",
  pageCount: 1,
};
