export type DocumentType = 
  | "MOU"
  | "EXPERIENCE_LETTER"
  | "CONTRACT_LETTER"
  | "FREELANCE_CONTRACT"
  | "IP_RIGHTS_LETTER"
  | "EMPLOYMENT_OFFER"
  | "INTERNSHIP_OFFER"
  | "APPOINTMENT_LETTER"
  | "JOINING_LETTER"
  | "POLICY_LETTER"
  | "NDA"
  | "FREELANCE_NDA"
  | "INTERNSHIP_CERTIFICATE"
  // Legacy aliases for backward compatibility with existing saved docs
  | "OFFER_LETTER"
  | "INTERNSHIP_LETTER"
  | "PROMOTION_LETTER"
  | "CUSTOM";

export type CompensationType = "unpaid" | "ta" | "stipend" | "custom";

export interface CompanyConfig {
  companyName: string;
  companyTagline: string;
  logoUrl: string;
  signeeName: string;
  signeeTitle: string;
  signeeSignatureUrl: string;
  stampUrl: string;
  address: string;
  email: string;
  phone: string;
  website: string;
  registrationNo: string;
  primaryColor: string;
  letterheadStyle?: "kavach" | "panther";
}

export interface SalaryBreakdown {
  basicMonthly: number;
  hraMonthly: number;
  specialAllowanceMonthly: number;
  pfMonthly: number;
  medicalAllowanceMonthly: number;
}

export interface DocumentData {
  id: string;
  docNumber: string;
  type: DocumentType;
  customTitle?: string; // Custom user-defined document name (e.g. "Relieving Letter")
  certificateDescription?: string; // Dynamic recognition/appreciation citation on certificates
  issueDate: string;
  
  // Candidate Details
  candidateName: string;
  candidateEmail: string;
  candidateAddress: string;
  candidatePhone: string;
  
  // Role & Department
  role: string;
  department: string;
  workLocation: string; // e.g. "Remote", "Hybrid", "New Delhi"
  reportingTo: string;
  projectName?: string;
  
  // Offer / Agreement specific
  joiningDate: string;
  expiryDate: string; // offer validity
  probationPeriod: string; // e.g. "3 months"
  noticePeriod: string; // e.g. "30 days"
  employmentType?: string; // e.g. "Intern", "Full Time"
  
  // Financials & Allowances
  annualCtc: number; // in INR / Currency
  stipendMonthly?: number; // for internship
  taRatePerDay?: number | string; // Travel Allowance daily rate (e.g. 100)
  compensationType?: CompensationType;
  compensationCustomText?: string;
  salaryBreakdown?: SalaryBreakdown;
  
  // Custom clauses / notes
  employmentContentMode?: "structured" | "blank";
  customBodyContent?: string;
  customFontSize?: number | string;
  includeSignatureAndStamp?: boolean;
  includeSignature?: boolean;
  includeStamp?: boolean;
  appointmentTerms?: string[];
  customClauses: string[];
  additionalNotes: string;

  // Status
  status: "Draft" | "Issued" | "Signed" | "Archived";
  createdAt: string;

  // Anti-tamper & E-Sign
  magicLinkToken?: string;
  sha256Hash?: string;
  pdfUrl?: string;
}

export interface CSVRowInput {
  candidateName: string;
  candidateEmail: string;
  candidateAddress?: string;
  role: string;
  department?: string;
  joiningDate: string;
  annualCtc?: number;
  stipendMonthly?: number;
  workLocation?: string;
}

export interface CustomTemplateData {
  id: string;
  title: string;
  type: DocumentType;
  description: string;
  clauses: string[];
  sampleNotes?: string;
  bodyContent?: string;
  isDefault?: boolean;
  createdAt?: string;
}
