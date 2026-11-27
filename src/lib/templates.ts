import { DocumentType, CompanyConfig } from "@/types/document";

export interface TemplateInfo {
  type: DocumentType;
  title: string;
  description: string;
  iconName: string;
  defaultClauses: string[];
  sampleNotes: string;
}

import { KAVACHX_TEMPLATE_MAP, getTemplateDefinition } from "@/templates/registry";

export interface TemplateInfo {
  type: DocumentType;
  title: string;
  description: string;
  iconName: string;
  defaultClauses: string[];
  sampleNotes: string;
}

export const DOCUMENT_TEMPLATES: Record<DocumentType, TemplateInfo> = {
  EMPLOYMENT_OFFER: {
    type: "EMPLOYMENT_OFFER",
    title: "Employment Letter",
    description: "Standard full-time employment offer with salary breakdown, probation terms, and benefits.",
    iconName: "Briefcase",
    defaultClauses: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.sampleNotes,
  },
  APPOINTMENT_LETTER: {
    type: "APPOINTMENT_LETTER",
    title: "Appointment Letter",
    description: "Official appointment letter validating designation, reporting manager, and onboarding induction.",
    iconName: "UserCheck",
    defaultClauses: KAVACHX_TEMPLATE_MAP.APPOINTMENT_LETTER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.APPOINTMENT_LETTER.sampleNotes,
  },

  CONTRACT_LETTER: {
    type: "CONTRACT_LETTER",
    title: "Contract Agreement Letter",
    description: "Fixed-term corporate service agreement defining project milestones, retainership fees, and service standards.",
    iconName: "FileCheck",
    defaultClauses: KAVACHX_TEMPLATE_MAP.CONTRACT_LETTER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.CONTRACT_LETTER.sampleNotes,
  },
  FREELANCE_CONTRACT: {
    type: "FREELANCE_CONTRACT",
    title: "Freelance Contractor Agreement",
    description: "Specialized agreement for remote gig workers, independent developers, and external technical consultants.",
    iconName: "Laptop",
    defaultClauses: KAVACHX_TEMPLATE_MAP.FREELANCE_CONTRACT.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.FREELANCE_CONTRACT.sampleNotes,
  },
  NDA: {
    type: "NDA",
    title: "Non-Disclosure Agreement (NDA)",
    description: "Comprehensive confidentiality agreement protecting proprietary code, trade secrets, data, and client info.",
    iconName: "ShieldLock",
    defaultClauses: KAVACHX_TEMPLATE_MAP.NDA.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.NDA.sampleNotes,
  },
  FREELANCE_NDA: {
    type: "FREELANCE_NDA",
    title: "Freelance Confidentiality (NDA)",
    description: "Specialized non-disclosure agreement tailored for external contractors, remote gig workers, and vendors.",
    iconName: "FileKey",
    defaultClauses: KAVACHX_TEMPLATE_MAP.FREELANCE_NDA.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.FREELANCE_NDA.sampleNotes,
  },
  
  EXPERIENCE_LETTER: {
    type: "EXPERIENCE_LETTER",
    title: "Experience & Relieving Certificate",
    description: "Official certificate verifying candidate's tenure, designation, conduct, and successful relieving.",
    iconName: "Award",
    defaultClauses: KAVACHX_TEMPLATE_MAP.EXPERIENCE_LETTER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.EXPERIENCE_LETTER.sampleNotes,
  },
  INTERNSHIP_CERTIFICATE: {
    type: "INTERNSHIP_CERTIFICATE",
    title: "Internship Certificate & Offer",
    description: "Formal internship letter covering learning objectives, project mentors, monthly stipend, and completion certification.",
    iconName: "GraduationCap",
    defaultClauses: KAVACHX_TEMPLATE_MAP.INTERNSHIP_CERTIFICATE.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.INTERNSHIP_CERTIFICATE.sampleNotes,
  },
  POLICY_LETTER: {
    type: "POLICY_LETTER",
    title: "Company Policy & Code of Conduct",
    description: "Comprehensive corporate policy handbook acknowledgment covering workplace standards, security, and ethics.",
    iconName: "ShieldAlert",
    defaultClauses: KAVACHX_TEMPLATE_MAP.POLICY_LETTER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.POLICY_LETTER.sampleNotes,
  },

  // Aliases for backward compatibility
  OFFER_LETTER: {
    type: "OFFER_LETTER",
    title: "Employment Offer Letter",
    description: "Standard full-time employment offer with salary breakdown, probation terms, and benefits.",
    iconName: "Briefcase",
    defaultClauses: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.sampleNotes,
  },
  INTERNSHIP_OFFER: {
    type: "INTERNSHIP_OFFER",
    title: "Internship Offer Letter",
    description: "Official internship joining confirmation letter with custom terms, dynamic compensation structure, and confidentiality obligations.",
    iconName: "GraduationCap",
    defaultClauses: KAVACHX_TEMPLATE_MAP.INTERNSHIP_OFFER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.INTERNSHIP_OFFER.sampleNotes,
  },
  INTERNSHIP_LETTER: {
    type: "INTERNSHIP_LETTER",
    title: "Internship Offer Letter",
    description: "Official internship joining confirmation letter with custom terms, dynamic compensation structure, and confidentiality obligations.",
    iconName: "GraduationCap",
    defaultClauses: KAVACHX_TEMPLATE_MAP.INTERNSHIP_OFFER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.INTERNSHIP_OFFER.sampleNotes,
  },
  PROMOTION_LETTER: {
    type: "PROMOTION_LETTER",
    title: "Promotion & Revision Letter",
    description: "Official confirmation of role promotion, designation update, and revised compensation package.",
    iconName: "TrendingUp",
    defaultClauses: KAVACHX_TEMPLATE_MAP.PROMOTION_LETTER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.PROMOTION_LETTER.sampleNotes,
  },
  CUSTOM: {
    type: "CUSTOM",
    title: "Custom Document Template",
    description: "Blank canvas template to write custom agreements, letters, or corporate notices.",
    iconName: "FileText",
    defaultClauses: KAVACHX_TEMPLATE_MAP.CONTRACT_LETTER.defaultClauses,
    sampleNotes: "Customize content as per company requirement.",
  },
  JOINING_LETTER: {
    type: "JOINING_LETTER",
    title: "Joining Confirmation Letter",
    description: "Official joining report and confirmation letter verifying employment commencement.",
    iconName: "UserCheck",
    defaultClauses: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.defaultClauses,
    sampleNotes: KAVACHX_TEMPLATE_MAP.EMPLOYMENT_OFFER.sampleNotes,
  },
  MOU: {
    type: "MOU",
    title: "Memorandum of Understanding (MOU)",
    description: "Bilateral agreement outlining terms and mutual understanding between parties.",
    iconName: "FileCheck",
    defaultClauses: KAVACHX_TEMPLATE_MAP.CONTRACT_LETTER.defaultClauses,
    sampleNotes: "Memorandum of Understanding entered into between parties.",
  },
  IP_RIGHTS_LETTER: {
    type: "IP_RIGHTS_LETTER",
    title: "Intellectual Property Rights Assignment",
    description: "Assignment and confidentiality of intellectual property developed during engagement.",
    iconName: "ShieldLock",
    defaultClauses: KAVACHX_TEMPLATE_MAP.NDA.defaultClauses,
    sampleNotes: "All IP and inventions remain proprietary property of the company.",
  },
};

export const COMPANY_PROFILES: Record<"kavach" | "panther", CompanyConfig> = {
  kavach: {
    companyName: "KavachX Pvt. Ltd.",
    companyTagline: "Safety Infrastructure Built for Organizations That Can't Afford Failure",
    logoUrl: "/kavachX/kavach-wordmark.svg",
    signeeName: "Abhay Namdev",
    signeeTitle: "Founder & CEO",
    signeeSignatureUrl: "/certificate/sign.svg",
    stampUrl: "/kavachX/kavachxStamp.png",
    address: "215, Nainagarh Nagra Jhansi, UP",
    email: "connect@kavachx.io",
    phone: "+91- 6393957916",
    website: "www.kavachx.com",
    registrationNo: "U62099UP2026PTC241435",
    primaryColor: "#000000",
    letterheadStyle: "kavach",
  },
  panther: {
    companyName: "Panthar InfoHub Pvt. Ltd.",
    companyTagline: "Information & Enterprise Technology Solutions",
    logoUrl: "/certificate/pantharLogo.svg",
    signeeName: "Abhay Namdev",
    signeeTitle: "Founder & CEO",
    signeeSignatureUrl: "/certificate/sign.svg",
    stampUrl: "/panther/pantherStamp.png",
    address: "Block No 7, 1st Floor, Janki Tower, Kopri Gaon, Thane( East ) - 400603",
    email: "connect@pantharinfohub.com",
    phone: "+91 6393957916",
    website: "www.pantharinfohub.com",
    registrationNo: "CIN : U72900MH2021PTC363210",
    primaryColor: "#f59e0b",
    letterheadStyle: "panther",
  },
};

export const DEFAULT_COMPANY_CONFIG: CompanyConfig = COMPANY_PROFILES.panther;

export const DEFAULT_KAVACH_CERTIFICATE_DESCRIPTION =
  "In recognition of your valuable contributions,\ndedication and continuous support.\nThank you for being an important part\nof this journey.";

export const DEFAULT_PANTHAR_CERTIFICATE_DESCRIPTION =
  "For Successfully Completing A 3-Month Internship As An UI/UX Designer Intern At Panthar Infohub Pvt. Ltd. During His Internship, Nihal Ahirwar Demonstrated Exceptional Dedication And Commitment To His Role.\n\nInternship Period: 23th June 2026 To 23th September 2026.";

// Helper to convert number to Indian words
export function numberToIndianWords(num: number): string {
  if (!num || isNaN(num)) return "Rupees Zero Only";
  const a = [
    "", "One ", "Two ", "Three ", "Four ", "Five ", "Six ", "Seven ", "Eight ", "Nine ",
    "Ten ", "Eleven ", "Twelve ", "Thirteen ", "Fourteen ", "Fifteen ", "Sixteen ",
    "Seventeen ", "Eighteen ", "Nineteen "
  ];
  const b = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const numToWords = (n: number): string => {
    let str = "";
    if (n >= 10000000) {
      str += numToWords(Math.floor(n / 10000000)) + "Crore ";
      n %= 10000000;
    }
    if (n >= 100000) {
      str += numToWords(Math.floor(n / 100000)) + "Lakh ";
      n %= 100000;
    }
    if (n >= 1000) {
      str += numToWords(Math.floor(n / 1000)) + "Thousand ";
      n %= 1000;
    }
    if (n >= 100) {
      str += numToWords(Math.floor(n / 100)) + "Hundred ";
      n %= 100;
    }
    if (n > 0) {
      if (n < 20) {
        str += a[n];
      } else {
        str += b[Math.floor(n / 10)] + " " + a[n % 10];
      }
    }
    return str.trim() + " ";
  };

  const words = numToWords(Math.round(num)).trim();
  return `Rupees ${words} Only`;
}
