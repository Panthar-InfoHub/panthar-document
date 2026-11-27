import { TemplateDefinition } from "../types";

export const pantherFreelanceContract: TemplateDefinition = {
  type: "FREELANCE_CONTRACT",
  title: "Freelance Contractor Agreement",
  category: "Contracts & Freelance",
  description: "Comprehensive freelance agreement detailing milestone sprint delivery, IP transfer, and payment processing.",
  iconName: "Laptop",
  defaultClauses: [
    "Project Engagement: Panthar InfoHub Pvt. Ltd. retains the Contractor on an independent freelance basis for software engineering, design, and technical delivery.",
    "Sprint Milestones & Payment: Compensation shall be disbursed on a per-milestone basis upon formal code review approval by the designated Panthar Delivery Manager.",
    "Sole IP Ownership: All deliverables, software modules, graphic assets, and technical documentation produced under this agreement are the exclusive intellectual property of Panthar InfoHub Pvt. Ltd.",
    "Non-Solicitation: During the engagement and for 12 months thereafter, the Contractor shall not directly or indirectly solicit any clients or employees of Panthar InfoHub.",
    "Termination Terms: Panthar InfoHub reserves the right to terminate this contract with 7 days written notice in the event of milestone delivery delay or sub-standard code quality."
  ],
  sampleNotes: "Contractor must submit verified digital milestone sign-offs alongside payment claims.",
  recommendedCtcMode: "none",
  pageCount: 8,
};
