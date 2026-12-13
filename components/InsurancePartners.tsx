import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Phone, ShieldCheck } from "@/components/icons";
import { getInsurancePartners, INSURANCE_PHONE, type InsurancePartner } from "@/lib/insurance";

const CSS = `
@keyframes ip-left{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@keyframes ip-right{from{transform:translateX(-50%)}to{transform:translateX(0)}}
.ip-l{animation:ip-left 55s linear infinite}
.ip-r{animation:ip-right 60s linear infinite}
.ip-wrap:hover .ip-l,.ip-wrap:hover .ip-r,.ip-wrap:focus-within .ip-l,.ip-wrap:focus-within .ip-r{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.ip-l,.ip-r{animation:none}.ip-wrap{overflow-x:auto}}
`;

function Row({ partners, dir }: { partners: InsurancePartner[]; dir: "l" | "r" }) {
  // the list is rendered twice inside one track so the loop has no gap
  const cards = (copy: boolean) => partners.map(x => (
    <li key={(copy ? "b-" : "a-") + x.slug} aria-hidden={copy || undefined}
      className="relative mx-2.5 h-20 w-44 shrink-0 overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_rgba(13,69,128,0.12)] ring-1 ring-navy-700/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(13,69,128,0.25)]">
      <Image src={x.logo} alt={copy ? "" : `${x.name} logo`} fill sizes="176px" className="object-contain p-1.5" />
    </li>
  ));
  return (
    <div className="ip-wrap overflow-hidden py-2.5 [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
      <ul className={`ip-${dir} flex w-max`}>{cards(false)}{cards(true)}</ul>
    </div>
  );
}

// Home page strip: two rows of partner logos drifting in opposite directions.
export default async function InsurancePartners() {
  const partners = await getInsurancePartners();
  if (!partners.length) return null;
  const half = Math.ceil(partners.length / 2);

  return (
    <section aria-labelledby="insurance-title" className="relative overflow-hidden bg-lilac-50 py-20 md:py-24">
      <style>{CSS}</style>
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-4 py-1.5 text-sm font-semibold text-white"><ShieldCheck size={16} aria-hidden="true" /> Cashless treatment</p>
            <h2 id="insurance-title" className="mt-4 max-w-2xl font-display text-4xl font-bold leading-[1.05] text-navy-700 md:text-6xl">With all TPA &amp; insurance partners</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a href={`tel:${INSURANCE_PHONE.tel}`} className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-900"><Phone size={18} aria-hidden="true" /> {INSURANCE_PHONE.display}</a>
            <Link href="/insurance" className="inline-flex items-center gap-2 font-semibold text-navy-700 underline-offset-4 hover:underline">All partners <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <Row partners={partners.slice(0, half)} dir="l" />
        <Row partners={partners.slice(half)} dir="r" />
      </div>
    </section>
  );
}
