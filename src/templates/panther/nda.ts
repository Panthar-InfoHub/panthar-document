import { TemplateDefinition } from "../types";

export const pantherNda: TemplateDefinition = {
  type: "NDA",
  title: "Non-Disclosure Agreement (NDA)",
  category: "Legal & Confidentiality",
  description: "Comprehensive 4-page enterprise confidentiality deed protecting proprietary trade secrets, algorithms, and project code.",
  iconName: "ShieldLock",
  defaultClauses: [
    "Definition of Confidential Materials: Encompasses all source repositories, proprietary models, financial algorithms, customer databases, operational blueprints, and strategy decks disclosed by Panthar InfoHub.",
    "Strict Non-Disclosure Covenants: Recipient agrees to safeguard Confidential Information with the utmost degree of professional diligence and prevent unauthorized distribution, copying, or public dissemination.",
    "Intellectual Property Ownership: All technical enhancements, code modules, architectures, and inventions conceived during engagement remain the sole and exclusive property of Panthar InfoHub Pvt. Ltd.",
    "Term & Survival: Non-disclosure covenants shall commence on the Effective Date and remain perpetually binding for trade secrets.",
    "Governing Jurisdiction: Breaches cause irreparable injury entitling Panthar InfoHub to liquidated damages and relief in the competent courts of Jhansi (Uttar Pradesh)."
  ],
  sampleNotes: "Legally enforceable enterprise deed. Both authorized corporate parties must execute duplicate copies.",
  recommendedCtcMode: "none",
  pageCount: 4,
};
