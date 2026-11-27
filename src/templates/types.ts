import { DocumentType, DocumentData } from "@/types/document";

export type TemplateCategory = 
  | "Employment & HR" 
  | "Contracts & Freelance" 
  | "Legal & Confidentiality" 
  | "Policy & Verification";

export interface TemplateDefinition {
  type: DocumentType;
  title: string;
  category: TemplateCategory;
  description: string;
  iconName: string; // Lucide icon identifier
  defaultClauses: string[];
  sampleNotes: string;
  requiredFields?: (keyof DocumentData)[];
  recommendedCtcMode?: "annual" | "monthly" | "none";
  pageCount?: number;
}
