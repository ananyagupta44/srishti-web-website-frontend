// TPA and insurance partners. The logos in /public/insurance were cut from the hospital's own poster.
// For crisper logos, replace them with the official files (same names, .png or .svg) or change `logo` below.
// When the backend is ready, replace the body of getInsurancePartners() with a fetch.

export type InsurancePartner = { slug: string; name: string; logo: string };

// Taken from the poster. Confirm this is the number you want on the site.
export const INSURANCE_PHONE = { tel: "+919376266610", display: "93762 66610" };

const p = (slug: string, name: string): InsurancePartner => ({ slug, name, logo: `/insurance/${slug}.png` });

const PARTNERS: InsurancePartner[] = [
  p("hdfc-ergo", "HDFC ERGO"), p("icici-lombard", "ICICI Lombard"), p("star-health", "Star Health Insurance"), p("niva-bupa", "Niva Bupa"), p("bajaj-allianz", "Bajaj Allianz"),
  p("care-health", "Care Health Insurance"), p("reliance-general", "Reliance General Insurance"), p("tata-aig", "Tata AIG"), p("aditya-birla-health", "Aditya Birla Health Insurance"), p("manipalcigna", "ManipalCigna Health Insurance"),
  p("chola-ms", "Chola MS General Insurance"), p("sbi-general", "SBI General Insurance"), p("digit", "Digit General Insurance"), p("royal-sundaram", "Royal Sundaram General Insurance"), p("kotak-general", "Kotak General Insurance"),
  p("acko", "Acko"), p("edelweiss-general", "Edelweiss General Insurance"), p("oriental-insurance", "Oriental Insurance"), p("liberty-general", "Liberty General Insurance"), p("bharti-axa", "Bharti AXA General Insurance"),
  p("zuno", "Zuno General Insurance"), p("united-india", "United India Insurance"), p("shriram-general", "Shriram General Insurance"), p("raheja-qbe", "Raheja QBE"), p("future-generali", "Future Generali"),
];

export async function getInsurancePartners(): Promise<InsurancePartner[]> { return PARTNERS; }
