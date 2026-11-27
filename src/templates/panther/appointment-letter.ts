import { TemplateDefinition } from "../types";

export const pantherAppointmentLetter: TemplateDefinition = {
  type: "APPOINTMENT_LETTER",
  title: "Appointment Letter",
  category: "Employment & HR",
  description: "Official corporate appointment letter confirming designation, reporting manager, onboarding induction, and company policies.",
  iconName: "UserCheck",
  defaultClauses: [
    "Appointment Confirmation: Panthar InfoHub Pvt. Ltd. is pleased to offer you the position of employment at our organization.",
    "Induction & Verification: You are required to report to your designated reporting manager on the scheduled joining date with all verification documents.",
    "Professional Excellence: We believe your skills and experience will be a great asset, and we look forward to achieving mutual success together.",
    "Company Compliance: Continued employment is subject to adherence to all company standards, security procedures, and code of conduct charters.",
    "HR Support & Queries: The HR department remains available for any questions or support prior to and during your onboarding."
  ],
  sampleNotes: "Please bring all original educational, identity, and experience credentials for verification on your scheduled joining date.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
