import { SITE } from "./site";

/** Shown at the top of privacy and terms pages. Update when policies are revised. */
export const LEGAL_EFFECTIVE_DATE = "30 December 2026";

export const LEGAL_CONTACT = {
  email: "info@srishtihospital.in",
  phone: SITE.contactNumber,
  phoneTel: SITE.contactTel,
  address: SITE.address,
  hospitalName: SITE.name,
} as const;