import type { Metadata } from "next";
import { Phone, ShieldCheck } from "@/components/icons";
import { getInsurancePartners, INSURANCE_PHONE } from "@/lib/insurance";
import PartnerGrid from "./PartnerGrid";

export const metadata: Metadata = {
  title: "TPA & insurance partners | Srishti Hospital",
  description: "Cashless treatment at Srishti Hospital with all our TPA and insurance partners.",
};

export default async function InsurancePage() {
  const partners = await getInsurancePartners();
  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 py-16 text-white md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lilac-500/30 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-sm font-semibold"><ShieldCheck size={16} aria-hidden="true" /> Cashless treatment</p>
          <h1 className="mt-5 max-w-3xl font-display text-5xl font-bold leading-[0.95] md:text-7xl">TPA &amp; insurance partners</h1>
          <p className="mt-5 max-w-xl text-xl text-white/80">Cashless treatment with all our partners.</p>
          <a href={`tel:${INSURANCE_PHONE.tel}`} className="mt-8 inline-flex items-center gap-2 rounded-full bg-lilac-500 px-8 py-3.5 font-semibold text-navy-900 transition-colors hover:bg-lilac-200"><Phone size={18} aria-hidden="true" /> {INSURANCE_PHONE.display}</a>
        </div>
      </section>

      <section className="bg-lilac-50 py-16">
        <div className="mx-auto max-w-7xl px-4"><PartnerGrid partners={partners} /></div>
      </section>

      <section className="bg-white py-14">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4">
          <div>
            <h2 className="font-display text-3xl font-bold text-navy-700 md:text-4xl">Do not see your insurer?</h2>
            <p className="mt-2 text-ink/75">Call us and we will check whether we can help.</p>
          </div>
          <a href={`tel:${INSURANCE_PHONE.tel}`} className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-8 py-3.5 font-semibold text-white hover:bg-navy-900"><Phone size={18} aria-hidden="true" /> {INSURANCE_PHONE.display}</a>
        </div>
      </section>
    </>
  );
}
