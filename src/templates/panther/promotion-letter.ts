import { TemplateDefinition } from "../types";

export const pantherPromotionLetter: TemplateDefinition = {
  type: "PROMOTION_LETTER",
  title: "Promotion Letter",
  category: "Employment & HR",
  description: "Official career progression letter acknowledging exemplary contributions, enhanced responsibilities, and revised leadership scope.",
  iconName: "TrendingUp",
  defaultClauses: [
    "Promotion Announcement: Panthar InfoHub Pvt. Ltd. is pleased to promote you to your new role in recognition of exceptional performance.",
    "Enhanced Responsibilities: You will lead key development initiatives, mentor team members, and drive core architectural decisions.",
    "Role Onboarding: Please report to your assigned Technical Lead or Department Head for onboarding into your promoted role.",
    "Continued Excellence: We sincerely appreciate your continued dedication and commitment to organizational excellence.",
    "Recognition: Congratulations on your well-deserved promotion and continued professional success."
  ],
  sampleNotes: "Official promotion notice recognized and recorded in Panthar InfoHub corporate registry.",
  recommendedCtcMode: "none",
  pageCount: 1,
};
