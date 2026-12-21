import { SITE } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Building2, CalendarDays, Check, ClipboardList, FileText, FlaskConical, HeartPulse, Package, Phone, Stethoscope, UserCheck } from "lucide-react";
import { getService, getServices } from "@/lib/data";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const s = await getService(id);
  return { title: s ? `${s.name} | Srishti Hospital` : "Service | Srishti Hospital" };
}

const META = {
  PACKAGE: { label: "Package", noun: "package", icon: Package },
  TEST: { label: "Test", noun: "test", icon: FlaskConical },
  TREATMENT: { label: "Treatment", noun: "treatment", icon: HeartPulse },
} as const;

// Placeholder wording describing how booking works on this site. Replace with your hospital's real process.
const STEPS = {
  PACKAGE: [
    { icon: CalendarDays, title: "Choose a day", text: "Pick the day you would like to come." },
    { icon: Building2, title: "We contact you", text: "Our team calls to arrange the day and time, and how to prepare." },
    { icon: FileText, title: "Get your reports", text: "Your results are added to your account when they are ready." },
  ],
  TEST: [
    { icon: CalendarDays, title: "Choose a day and time", text: "Pick what suits you. It is confirmed straight away." },
    { icon: Building2, title: "Visit or home collection", text: "Come to the hospital, or ask for a sample to be collected at home." },
    { icon: FileText, title: "Get your report", text: "Your results are added to your account when they are ready." },
  ],
  TREATMENT: [
    { icon: ClipboardList, title: "Book a time", text: "Choose the treatment and the day and time that suit you." },
    { icon: UserCheck, title: "Meet your specialist", text: "Discuss your care, your questions and the plan with the doctor." },
    { icon: Stethoscope, title: "Plan your care", text: "Schedule the treatment and follow-up visits in one place." },
  ],
} as const;

const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default async function ServicePage({ params }: Props) {
  const { id } = await params;
  const [svc, all] = await Promise.all([getService(id), getServices()]);
  if (!svc) notFound();

  const key = (svc.type in META ? svc.type : "TEST") as keyof typeof META;
  const meta = META[key];
  const isPkg = key === "PACKAGE";
  const book = `/appointments/new?service=${svc.id}`;

  const related = all.filter(s => s.type === svc.type && String(s.id) !== String(svc.id)).slice(0, 8);
  const inPackages = isPkg ? [] : all.filter(s => s.type === "PACKAGE" && s.includes?.includes(svc.name));
  const testByName = new Map(all.filter(s => s.type === "TEST").map(s => [s.name, s.id]));

  return (
    <>
      <section className="relative overflow-hidden bg-lilac-50">
        <span aria-hidden="true" className="pointer-events-none absolute -bottom-6 right-0 select-none font-display text-[8rem] font-bold uppercase leading-none text-transparent opacity-70 [-webkit-text-stroke:2px_var(--color-lilac-500)] md:text-[15rem]">
          {meta.label}
        </span>
        <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-8">
          <Link href="/services" className="inline-flex items-center gap-2 font-semibold text-navy-700 hover:text-lilac-600">
            <ArrowLeft size={20} aria-hidden="true" /> All services
          </Link>
          <div className="mt-10 flex flex-wrap items-center gap-3">
            <p className="inline-flex items-center gap-2 rounded-full border border-navy-700/25 bg-white px-4 py-1.5 text-sm font-semibold text-navy-700">
              <meta.icon size={16} aria-hidden="true" /> {meta.label}
            </p>
            {svc.audience && <p className="rounded-full bg-lilac-200 px-4 py-1.5 text-sm font-semibold text-navy-700">{svc.audience}</p>}
          </div>
          <h1 className="mt-4 max-w-4xl font-display text-6xl font-bold leading-[0.9] text-navy-700 md:text-8xl">{svc.name}</h1>
          <p className="mt-6 max-w-xl text-xl text-ink/80">
            {svc.description || (isPkg ? "Tests and consultations bundled at one price. Choose a day and our team will confirm the time." : "Book a slot and our team will confirm the details with you.")}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <Link href={book} className="group inline-flex items-center gap-2 rounded-full bg-navy-700 px-8 py-4 text-lg font-semibold text-white transition-colors hover:bg-navy-900">
              Book this {meta.noun}
              <ArrowRight size={20} aria-hidden="true" className="transition group-hover:translate-x-1.5" />
            </Link>
            {svc.price != null && (isPkg ? (
              <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full bg-navy-700 text-center text-white">
                <span className="font-display text-3xl font-bold leading-none">{rupees(svc.price)}</span>
                <span className="mt-1 text-xs font-semibold uppercase tracking-widest">Only</span>
              </div>
            ) : <p className="font-display text-4xl font-bold text-navy-700">{rupees(svc.price)}</p>)}
            <a href={"tel:" + SITE.contactTel} className="inline-flex items-center gap-2 font-semibold text-navy-700 underline"><Phone size={16} aria-hidden="true" /> Prefer to call?</a>
          </div>
        </div>
      </section>

      {isPkg && svc.includes?.length ? (
        <section className="mx-auto max-w-7xl px-4 pt-20">
          <h2 className="font-display text-5xl font-bold text-navy-700">What&apos;s included</h2>
          <p className="mt-1 text-ink/70">{svc.includes.length} inclusions</p>
          <ul className="mt-8 grid gap-x-10 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
            {svc.includes.map(it => {
              const testId = testByName.get(it);
              return (
                <li key={it} className="flex items-start gap-3 border-b border-navy-700/10 pb-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><Check size={12} strokeWidth={3.5} aria-hidden="true" /></span>
                  {testId ? <Link href={`/services/${testId}`} className="font-medium text-navy-700 underline-offset-4 hover:underline">{it}</Link> : <span className="text-ink/85">{it}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      {inPackages.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pt-20">
          <h2 className="font-display text-5xl font-bold text-navy-700">Part of these packages</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {inPackages.map(p => (
              <li key={p.id}>
                <Link href={`/services/${p.id}`} className="flex items-center justify-between gap-4 rounded-2xl border-2 border-navy-700 px-6 py-4 transition-colors hover:bg-lilac-200">
                  <span className="font-display text-2xl font-bold text-navy-700">{p.name}</span>
                  {p.price != null && <span className="font-semibold text-navy-700">{rupees(p.price)}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-20">
        <h2 className="font-display text-5xl font-bold text-navy-700">How it works</h2>
        <ol className="mt-10 grid gap-10 md:grid-cols-3">
          {STEPS[key].map((st, i) => (
            <li key={st.title} className="border-t-2 border-navy-700 pt-5">
              <span aria-hidden="true" className="font-display text-8xl font-bold leading-none text-transparent [-webkit-text-stroke:2px_var(--color-navy-700)]">{i + 1}</span>
              <h3 className="mt-3 flex items-center gap-3 font-display text-3xl font-bold text-navy-700"><st.icon size={26} aria-hidden="true" className="text-lilac-600" />{st.title}</h3>
              <p className="mt-2 text-ink/75">{st.text}</p>
            </li>
          ))}
        </ol>
      </section>

      {related.length > 0 && (
        <section className="bg-lilac-50 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="font-display text-4xl font-bold text-navy-700">More {meta.noun}s</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {related.map(r => (
                <li key={r.id}>
                  <Link href={`/services/${r.id}`} className="block rounded-full bg-white px-5 py-2.5 text-sm font-medium text-navy-700 shadow-sm transition-shadow hover:shadow-[0_8px_24px_rgba(13,69,128,0.25)]">{r.name}</Link>
                </li>
              ))}
            </ul>
            <Link href="/services" className="mt-6 inline-block text-sm font-semibold text-lilac-600 hover:underline">View everything</Link>
          </div>
        </section>
      )}
    </>
  );
}