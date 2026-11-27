import { TemplateDefinition } from "../types";
import { kavachxExperienceLetter } from "./experience-letter";
import { kavachxContractLetter } from "./contract-letter";
import { kavachxFreelanceContract } from "./freelance-contract";
import { kavachxEmploymentOffer } from "./employment-letter";
import { kavachxAppointmentLetter } from "./appointment-letter";
import { kavachxPromotionLetter } from "./promotion-letter";
import { kavachxInternshipOffer } from "./internship-offer";
import { kavachxPolicyLetter } from "./policy";
import { kavachxNda } from "./nda";
import { kavachxFreelanceNda } from "./freelance-nda";
import { kavachxInternshipCertificate } from "./internship-certificate";

export const KAVACHX_TEMPLATES: TemplateDefinition[] = [
  kavachxEmploymentOffer,
  kavachxInternshipOffer,
  kavachxAppointmentLetter,
  kavachxPromotionLetter,
  kavachxContractLetter,
  kavachxFreelanceContract,
  kavachxNda,
  kavachxFreelanceNda,
  kavachxInternshipCertificate,
  kavachxPolicyLetter,
];

export const KAVACHX_TEMPLATE_MAP: Record<string, TemplateDefinition> = {
  EMPLOYMENT_OFFER: kavachxEmploymentOffer,
  OFFER_LETTER: kavachxEmploymentOffer,
  INTERNSHIP_OFFER: kavachxInternshipOffer,
  APPOINTMENT_LETTER: kavachxAppointmentLetter,
  JOINING_LETTER: kavachxAppointmentLetter,
  PROMOTION_LETTER: kavachxPromotionLetter,
  CONTRACT_LETTER: kavachxContractLetter,
  FREELANCE_CONTRACT: kavachxFreelanceContract,
  NDA: kavachxNda,
  FREELANCE_NDA: kavachxFreelanceNda,
  INTERNSHIP_CERTIFICATE: kavachxInternshipCertificate,
  POLICY_LETTER: kavachxPolicyLetter,
  EXPERIENCE_LETTER: kavachxExperienceLetter,
  MOU: kavachxContractLetter,
  IP_RIGHTS_LETTER: kavachxNda,
  
  // Backward compatibility aliases
  INTERNSHIP_LETTER: kavachxInternshipOffer,
  CUSTOM: kavachxContractLetter,
};
