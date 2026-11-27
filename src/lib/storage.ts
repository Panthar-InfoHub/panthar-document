import { CompanyConfig, DocumentData } from "@/types/document";
import { DEFAULT_COMPANY_CONFIG } from "./templates";

const STORAGE_KEYS = {
  COMPANY_CONFIG: "kx_doc_company_config",
  DOCUMENT_HISTORY: "kx_doc_history",
  ACTIVE_DRAFT: "kx_doc_active_draft"
};

export const getCompanyConfig = (): CompanyConfig => {
  if (typeof window === "undefined") return DEFAULT_COMPANY_CONFIG;
  try {
    const data = localStorage.getItem(STORAGE_KEYS.COMPANY_CONFIG);
    if (!data) return DEFAULT_COMPANY_CONFIG;
    const parsed = JSON.parse(data);
    const isPanther =
      parsed.letterheadStyle === "panther" ||
      Boolean(parsed.companyName?.toLowerCase().includes("panthar"));

    let modified = false;
    if (isPanther) {
      if (
        !parsed.signeeSignatureUrl ||
        parsed.signeeSignatureUrl.includes("<svg") ||
        !parsed.logoUrl ||
        parsed.logoUrl.includes("panther-letterhead")
      ) {
        parsed.logoUrl = "/certificate/pantharLogo.svg";
        parsed.signeeSignatureUrl = "/certificate/sign.svg";
        modified = true;
      }
    } else {
      if (!parsed.signeeSignatureUrl || parsed.signeeSignatureUrl.includes("<svg")) {
        parsed.signeeSignatureUrl = "/certificate/sign.svg";
        modified = true;
      }
    }

    if (modified) {
      try {
        localStorage.setItem(STORAGE_KEYS.COMPANY_CONFIG, JSON.stringify(parsed));
      } catch {}
    }
    return parsed;
  } catch (err) {
    console.error("Error reading company config", err);
    return DEFAULT_COMPANY_CONFIG;
  }
};

export const saveCompanyConfig = (config: CompanyConfig): void => {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(STORAGE_KEYS.COMPANY_CONFIG, JSON.stringify(config));
  } catch (err) {
    console.error("Error saving company config", err);
  }
};

export const getDocumentHistory = (): DocumentData[] => {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(STORAGE_KEYS.DOCUMENT_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (err) {
    console.error("Error reading document history", err);
    return [];
  }
};

export const saveDocumentToHistory = (doc: DocumentData): DocumentData[] => {
  if (typeof window === "undefined") return [];
  try {
    const history = getDocumentHistory();
    const existingIndex = history.findIndex(d => d.id === doc.id);
    let updatedHistory: DocumentData[];
    
    if (existingIndex >= 0) {
      updatedHistory = [...history];
      updatedHistory[existingIndex] = doc;
    } else {
      updatedHistory = [doc, ...history];
    }
    
    localStorage.setItem(STORAGE_KEYS.DOCUMENT_HISTORY, JSON.stringify(updatedHistory));
    return updatedHistory;
  } catch (err) {
    console.error("Error saving document", err);
    return getDocumentHistory();
  }
};

export const deleteDocumentFromHistory = (id: string): DocumentData[] => {
  if (typeof window === "undefined") return [];
  try {
    const history = getDocumentHistory();
    const updatedHistory = history.filter(d => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DOCUMENT_HISTORY, JSON.stringify(updatedHistory));
    return updatedHistory;
  } catch (err) {
    console.error("Error deleting document", err);
    return getDocumentHistory();
  }
};

export const generateNextDocNumber = (prefix = "KX"): string => {
  const history = getDocumentHistory();
  const year = new Date().getFullYear();
  const count = history.length + 1;
  const pad = String(count).padStart(4, "0");
  return `${prefix}-DOC-${year}-${pad}`;
};
