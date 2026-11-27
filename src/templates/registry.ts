import { DocumentType } from "@/types/document";
import { TemplateDefinition, TemplateCategory } from "./types";
import { KAVACHX_TEMPLATES, KAVACHX_TEMPLATE_MAP } from "./kavachx";
import { PANTHER_TEMPLATES, PANTHER_TEMPLATE_MAP } from "./panther";

export * from "./types";
export * from "./kavachx";
export * from "./panther";

/**
 * Returns the list of all 11 templates for a specific company
 */
export function getCompanyTemplates(companyKey: "kavach" | "panther" = "kavach"): TemplateDefinition[] {
  return companyKey === "panther" ? PANTHER_TEMPLATES : KAVACHX_TEMPLATES;
}

/**
 * Resolves a template definition for a specific company and document type
 */
export function getTemplateDefinition(
  type: DocumentType,
  companyKey: "kavach" | "panther" = "kavach"
): TemplateDefinition {
  const map = companyKey === "panther" ? PANTHER_TEMPLATE_MAP : KAVACHX_TEMPLATE_MAP;
  
  if (map[type]) {
    return map[type];
  }

  // Fallbacks for legacy aliases
  if (type === "OFFER_LETTER") return map.EMPLOYMENT_OFFER;
  if (type === "INTERNSHIP_LETTER") return map.INTERNSHIP_CERTIFICATE;
  if (type === "PROMOTION_LETTER") return map.EMPLOYMENT_OFFER;
  if (type === "CUSTOM") {
    return {
      type: "CUSTOM",
      title: "Custom Document",
      category: "Contracts & Freelance",
      description: "Fully customizable freeform legal document. Write or paste any content.",
      iconName: "FileCode",
      defaultClauses: [],
      sampleNotes: "",
    };
  }

  // Default to Employment Offer
  return map.EMPLOYMENT_OFFER;
}

/**
 * Returns templates grouped by category for clean UI rendering
 */
export function getTemplatesByCategory(
  companyKey: "kavach" | "panther" = "kavach"
): Record<TemplateCategory, TemplateDefinition[]> {
  const templates = getCompanyTemplates(companyKey);
  const categories: Record<TemplateCategory, TemplateDefinition[]> = {
    "Employment & HR": [],
    "Contracts & Freelance": [],
    "Legal & Confidentiality": [],
    "Policy & Verification": [],
  };

  for (const tmpl of templates) {
    if (categories[tmpl.category]) {
      categories[tmpl.category].push(tmpl);
    } else {
      categories["Employment & HR"].push(tmpl);
    }
  }

  return categories;
}
