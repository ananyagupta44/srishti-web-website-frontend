import Link from "next/link";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Building2, CalendarDays, Check, HeartPulse, Mail, MapPin, Phone, Send, type LucideIcon } from "lucide-react";
import Reveal from "@/components/Reveal";
import Welcome from "./Welcome";
import EnquiryForm from "./EnquiryForm";
import { getDepartments } from "@/lib/data";
import { nextDates } from "@/lib/slots";
import { SITE } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "International patients | Srishti Hospital",
  description: "Planning treatment in Jaipur? Send an enquiry to Srishti Hospital.",
};

// Placeholder wording describing how an enquiry works. Replace with the hospital's real process.
const STEPS: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Send, title: "Send your enquiry", text: "Tell us what you need, where you are and when you hope to travel." },
  { icon: Mail, title: "Hear back from our team", text: "We reply to your questions by email or phone." },
  { icon: CalendarDays, title: "Plan your visit", text: "Agree a date, then book your consultation with the doctor." },
  { icon: HeartPulse, title: "Arrive and get care", text: "Visit our NABH-accredited hospital in Jagatpura, Jaipur." },
];
const FACTS = [
  "100-bedded, NABH-accredited multispecialty hospital",
  "24×7 emergency department and ambulance services",
  "In-house pharmacy, open 24×7",
  "Appointments and reports in your online account",
];

export default async function InternationalPage() {
  await connection();
  const departments = await getDepartments();
  const minDate = nextDates(1)[0];

  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <svg aria-hidden="true" viewBox="0 0 200 200" fill="none" stroke="currentColor" strokeWidth="1.1"
          className="animate-float absolute -right-32 -top-24 h-[560px] w-[560px] text-lilac-500/40">
          <circle cx="100" cy="100" r="90" /><ellipse cx="100" cy="100" rx="38" ry="90" /><ellipse cx="100" cy="100" rx="70" ry="90" />
          <path d="M10 100h180M22 62h156M22 138h156" />
        </svg>
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lilac-200">International patients</p>
          <div className="mt-4"><Welcome /></div>
          <h1 className="mt-6 max-w-3xl font-display text-5xl font-bold leading-[0.95] md:text-7xl">Planning treatment in Jaipur? Start with a message.</h1>
          <p className="mt-6 max-w-xl text-xl text-white/80">Tell us what you need and when you hope to travel. Our team will reply by email or phone.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#enquiry" className="rounded-full bg-lilac-500 px-8 py-3.5 font-semibold text-navy-900 transition-colors hover:bg-lilac-200">Send an enquiry</a>
            <a href={`tel:${SITE.helplineTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/50 px-8 py-3 font-semibold hover:bg-white/10"><Phone size={18} aria-hidden="true" /> {SITE.helplineDisplay}</a>
          </div>
        </div>
      </section>

      <section id="enquiry" className="scroll-mt-36 bg-lilac-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div id="help" className="scroll-mt-36">
            <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">How it works</h2>
            <ol className="mt-8 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <Reveal delay={i * 90}>
                    <div className="flex gap-5">
                      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><s.icon size={24} aria-hidden="true" /></span>
                      <div>
                        <p className="font-display text-3xl font-bold leading-tight text-navy-700"><span className="text-lilac-600">0{i + 1}</span> {s.title}</p>
                        <p className="mt-1 text-ink/75">{s.text}</p>
                      </div>
                    </div>
                  </Reveal>
                </li>
              ))}
            </ol>

            <ul className="mt-10 space-y-3 border-t-2 border-navy-700 pt-6">
              {FACTS.map(f => (
                <li key={f} className="flex items-center gap-3 font-semibold text-navy-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{f}
                </li>
              ))}
            </ul>

            {departments.length > 0 && (
              <div className="mt-10">
                <h3 className="font-display text-3xl font-bold text-navy-700">What we treat</h3>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {departments.map(d => (
                    <li key={d.id}><Link href={`/departments/${d.id}`} className="block rounded-full bg-white px-4 py-2 text-sm font-medium text-navy-700 shadow-sm transition-shadow hover:shadow-[0_8px_24px_rgba(13,69,128,0.25)]">{d.name}</Link></li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-navy-700/10">
              <p className="flex items-start gap-3 text-ink/80"><MapPin size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-lilac-600" />{SITE.address}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-semibold text-navy-700">
                <a href={`tel:${SITE.helplineTel}`} className="inline-flex items-center gap-2 underline"><Phone size={16} aria-hidden="true" /> Patient helpline {SITE.helplineDisplay}</a>
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">Get directions</a>
              </p>
              <p className="mt-3 flex items-center gap-2 text-sm text-ink/70"><Building2 size={16} aria-hidden="true" /> Emergency care is open 24×7.</p>
            </div>
          </div>

          <div className="lg:sticky lg:top-36 lg:h-fit"><EnquiryForm departments={departments} minDate={minDate} /></div>
        </div>
      </section>
    </>
  );
}