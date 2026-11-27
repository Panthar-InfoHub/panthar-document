import { TemplateDefinition } from "../types";
import { pantherContractLetter } from "./contract-letter";
import { pantherFreelanceContract } from "./freelance-contract";
import { pantherEmploymentOffer } from "./employment-letter";
import { pantherAppointmentLetter } from "./appointment-letter";
import { pantherPolicyLetter } from "./policy";
import { pantherNda } from "./nda";
import { pantherFreelanceNda } from "./freelance-nda";
import { pantherInternshipCertificate } from "./internship-certificate";
import { pantherInternshipOffer } from "./internship-offer";

import { pantherPromotionLetter } from "./promotion-letter";

export const PANTHER_TEMPLATES: TemplateDefinition[] = [
  pantherEmploymentOffer,
  pantherInternshipOffer,
  pantherAppointmentLetter,
  pantherPromotionLetter,
  pantherContractLetter,
  pantherFreelanceContract,
  pantherNda,
  pantherFreelanceNda,

  pantherInternshipCertificate,
  pantherPolicyLetter,
];

export const PANTHER_TEMPLATE_MAP: Record<string, TemplateDefinition> = {
  EMPLOYMENT_OFFER: pantherEmploymentOffer,
  OFFER_LETTER: pantherEmploymentOffer,
  INTERNSHIP_OFFER: pantherInternshipOffer,
  APPOINTMENT_LETTER: pantherAppointmentLetter,
  JOINING_LETTER: pantherAppointmentLetter,
  PROMOTION_LETTER: pantherPromotionLetter,
  CONTRACT_LETTER: pantherContractLetter,
  FREELANCE_CONTRACT: pantherFreelanceContract,
  NDA: pantherNda,
  FREELANCE_NDA: pantherFreelanceNda,
  INTERNSHIP_CERTIFICATE: pantherInternshipCertificate,
  POLICY_LETTER: pantherPolicyLetter,
  
  // Backward compatibility aliases
  INTERNSHIP_LETTER: pantherInternshipOffer,
  CUSTOM: pantherContractLetter,
};
