import { TemplateDefinition } from "../types";

export const kavachxFreelanceContract: TemplateDefinition = {
  type: "FREELANCE_CONTRACT",
  title: "Freelance Contractor Agreement",
  category: "Contracts & Freelance",
  description: "Specialized agreement for remote gig workers, independent developers, and external technical consultants.",
  iconName: "Laptop",
  defaultClauses: [
    "Freelance Scope: The Freelancer agrees to deliver specified project modules, technical deliverables, and software features as defined in the statement of work.",
    "Milestone Billing & Payment: Payments shall be released on verified sprint delivery approvals within 15 business days of invoice verification.",
    "Deliverable Acceptance: All code submissions must pass standard automated test suites, code quality benchmarks, and peer security audits prior to sign-off.",
    "Full IP Assignment (Work Made for Hire): All source code, design artifacts, algorithms, and documentation produced shall be considered 'work made for hire' owned solely by KavachX Tech.",
    "Termination for Convenience: Either party may conclude the freelance engagement with a 14-day written notice, with pro-rated remuneration for accepted milestones."
  ],
  sampleNotes: "Freelancer must furnish invoice along with GST/PAN identification for disbursement processing.",
  recommendedCtcMode: "monthly",
  pageCount: 1,
};
