import { TemplateDefinition } from "../types";

export const pantherInternshipCertificate: TemplateDefinition = {
  type: "INTERNSHIP_CERTIFICATE",
  title: "Certificate of Internship",
  category: "Policy & Verification",
  description: "Official internship completion certificate with learning curriculum, duration, and performance verification.",
  iconName: "GraduationCap",
  defaultClauses: [
    "Internship Orientation: Panthar InfoHub Pvt. Ltd. is pleased to certify successful completion of the Technology Mentorship & Internship Program.",
    "Project Assignments & Review: The intern demonstrated dedication, active participation, and technical skills across client and internal projects.",
    "Professional Conduct: The intern supported team activities with professionalism, dedication, and positive initiative throughout the tenure.",
    "Performance Commendation: The intern's performance was commendable, and we appreciate their valuable contribution to the organization.",
    "Accredited Certificate of Completion: This official verified Panthar Internship Certificate is awarded with distinction."
  ],
  sampleNotes: "Certified corporate internship program document issued by Panthar InfoHub Pvt. Ltd.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
