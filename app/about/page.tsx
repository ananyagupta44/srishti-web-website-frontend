import Link from "next/link";
import type { Metadata } from "next";
import { Activity, ArrowRight, CalendarCheck, Check, HeartPulse, MapPin, Microscope, Phone, ShieldCheck, Stethoscope, Syringe } from "lucide-react";
import Reveal from "../../components/Reveal";
import Facilities from "./Facilities";

export const metadata: Metadata = {
  title: "About us | Srishti Hospital",
  description: "Srishti Hospital is a 100-bedded, NABH-accredited multispecialty hospital in Jaipur.",
};

const EMERGENCY_TEL = "+910000000000"; // TODO: replace with the hospital's emergency number
const HELPLINE = { display: "0141-4390000", tel: "+911414390000" }; // patient helpline, from the hospital's poster
const ADDRESS = "F1 & F10, Central Spine, Mahal Road, Jagatpura, Jaipur, Rajasthan";

const STATS = [
  { value: "100", label: "Beds, multispecialty" },
  { value: "24×7", label: "Emergency department" },
  { value: "24×7", label: "In-house pharmacy" },
  { value: "24×7", label: "Ambulance services" },
  { value: "NABH", label: "Accredited facility" },
];

const MISSION = [
  "To deliver safe, affordable and evidence-based healthcare.",
  "To provide 24×7 emergency and critical medical support.",
  "To combine advanced technology with personalized patient care.",
  "To maintain the highest standards of hygiene, safety and clinical governance.",
  "To promote preventive healthcare, early diagnosis and patient education.",
  "To continuously improve medical outcomes through innovation and digital health.",
];

const JOURNEY = [
  { label: "Consultation", icon: Stethoscope },
  { label: "Investigations", icon: Microscope },
  { label: "Treatment", icon: HeartPulse },
  { label: "Surgery", icon: Syringe },
  { label: "Rehabilitation", icon: Activity },
  { label: "Follow-up", icon: CalendarCheck },
];

const PILLARS = ["Quality of care", "Patient safety", "Infection control", "Medication management", "Patient rights", "Continuous improvement"];

const EMERGENCY = [
  "Emergency physicians and nursing staff, 24×7",
  "Rapid triage and assessment",
  "Emergency diagnostics and stabilisation",
  "Ambulance support",
  "Coordination with surgical and specialty teams",
  "Immediate referral and escalation protocols when required",
];

const label = "text-sm font-semibold uppercase tracking-[0.2em] text-lilac-600";

export default function AboutPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-lilac-50">
        <div aria-hidden="true" className="animate-spin-slow absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full border-[44px] border-lilac-200 border-t-lilac-500/60" />
        <div className="relative mx-auto max-w-7xl px-4 pb-24 pt-20">
          <p className={label}>About Srishti Hospital</p>
          <h1 className="mt-4 max-w-5xl font-display text-6xl font-bold leading-[0.9] text-navy-700 md:text-8xl">
            A trusted destination for advanced, safe and compassionate healthcare.
          </h1>
          <p className="mt-8 max-w-2xl text-xl text-ink/80">
            Srishti Hospital is a modern 100-bedded, NABH-accredited multispecialty hospital in Jaipur, committed to safe, ethical, accessible and patient-centric care. Medical and surgical services come together under one roof, combining clinical excellence, hospitality and technology.
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Link href="/appointments/new" className="rounded-full bg-navy-700 px-8 py-3.5 font-semibold text-white transition-colors hover:bg-navy-900">Book an appointment</Link>
            <Link href="/doctors" className="rounded-full border-2 border-navy-700 px-8 py-3 font-semibold text-navy-700 transition-colors hover:bg-navy-700 hover:text-white">Find a doctor</Link>
          </div>
        </div>
      </section>

      {/* At a glance */}
      <section aria-label="Hospital at a glance" className="bg-navy-900 text-white">
        <ul className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-14 md:grid-cols-5">
          {STATS.map(s => (
            <li key={s.label} className="border-l-2 border-lilac-500 pl-5">
              <p className="font-display text-6xl font-bold leading-none">{s.value}</p>
              <p className="mt-2 text-sm text-lilac-200">{s.label}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* Vision */}
     <section id="vision" className="mx-auto max-w-7xl scroll-mt-36 px-4 py-24">
        <Reveal>
          <p className={label}>Our vision</p>
          <p className="mt-6 max-w-5xl font-display text-4xl font-bold leading-[1.05] text-navy-700 md:text-6xl">
            To become one of Rajasthan’s most trusted healthcare institutions by providing <span className="text-lilac-600">world-class medical services</span> with compassion, integrity, innovation and excellence.
          </p>
        </Reveal>
      </section>

      {/* Mission */}
      <section id="mission" className="bg-lilac-50 py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <h2 className="font-display text-6xl font-bold leading-none text-navy-700 lg:sticky lg:top-36 lg:h-fit md:text-7xl">Our mission</h2>
          <ol className="border-t-2 border-navy-700">
            {MISSION.map((m, i) => (
              <li key={m}>
                <Reveal delay={i * 60}>
                  <div className="flex items-start gap-6 border-b border-navy-700/15 py-6">
                    <span aria-hidden="true" className="w-10 shrink-0 font-display text-3xl text-lilac-600">0{i + 1}</span>
                    <p className="text-xl text-ink/85">{m}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Integrated care */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal>
          <h2 className="font-display text-6xl font-bold leading-none text-navy-700 md:text-7xl">One team, one journey.</h2>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">Our multidisciplinary approach lets specialists work together for accurate diagnosis, coordinated treatment and better outcomes, from your first consultation to follow-up care.</p>
        </Reveal>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-6 md:gap-4">
          <span aria-hidden="true" className="absolute left-[8.33%] right-[8.33%] top-8 hidden h-0.5 bg-lilac-500/50 md:block" />
          {JOURNEY.map((j, i) => (
            <li key={j.label} className="relative text-center">
              <Reveal delay={i * 90}>
                <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-navy-700 text-white ring-8 ring-white"><j.icon size={26} aria-hidden="true" /></span>
                <p className="mt-4 font-display text-2xl font-bold text-navy-700">{j.label}</p>
              </Reveal>
            </li>
          ))}
        </ol>
      </section>

      {/* Accreditation */}
      <section  id="accreditation" className="bg-lilac-50 py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 lg:grid-cols-[320px_minmax(0,1fr)]">
          <Reveal className="mx-auto">
            <div className="relative flex h-64 w-64 flex-col items-center justify-center rounded-full border-[10px] border-navy-700 bg-white text-center">
              <span aria-hidden="true" className="absolute inset-3 rounded-full border-2 border-dashed border-lilac-500" />
              <ShieldCheck size={36} aria-hidden="true" className="text-lilac-600" />
              <span className="mt-1 font-display text-6xl font-bold leading-none text-navy-700">NABH</span>
              <span className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-ink/70">Accredited</span>
            </div>
          </Reveal>
          <Reveal>
            <h2 className="font-display text-6xl font-bold leading-none text-navy-700 md:text-7xl">Accredited for quality and patient safety.</h2>
            <p className="mt-5 max-w-2xl text-lg text-ink/80">
              NABH accreditation reflects a hospital’s commitment to defined standards of quality, patient safety, infection control, medication management, patient rights and continuous improvement. It is awarded after an independent assessment of the hospital’s processes, infrastructure and governance systems.
            </p>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {PILLARS.map(p => (
                <li key={p} className="flex items-center gap-3 font-semibold text-navy-700">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><Check size={14} strokeWidth={3} aria-hidden="true" /></span>{p}
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-ink/60">NABH is the National Accreditation Board for Hospitals &amp; Healthcare Providers.</p>
            {/* Add the certificate number and valid-until date here once the hospital supplies them */}
          </Reveal>
        </div>
      </section>

      {/* Facilities */}
      <section id="facilities" className="mx-auto max-w-7xl px-4 py-24">
        <Reveal>
          <h2 className="font-display text-6xl font-bold leading-none text-navy-700 md:text-7xl">Facilities and patient experience.</h2>
          <p className="mt-5 max-w-2xl text-lg text-ink/75">A healing environment with modern infrastructure and hospitality-focused services. Our Super Deluxe and Suite Rooms add comfort and privacy for patients and attendants, with professional nursing and medical care always close by.</p>
        </Reveal>
        <Facilities />
      </section>

      {/* Emergency */}
      <section id="emergency" className="relative overflow-hidden bg-navy-900 py-24 text-white">
        <div aria-hidden="true" className="animate-float absolute -bottom-40 -right-32 h-[460px] w-[460px] rounded-full border-[34px] border-lilac-500/15" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-2 lg:items-center">
          <Reveal>
            <p className="inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold uppercase tracking-widest">Open 24×7</p>
            <h2 className="mt-5 font-display text-6xl font-bold leading-none md:text-7xl">Emergency services, round the clock.</h2>
            <p className="mt-5 max-w-lg text-lg text-white/80">Our Emergency Department manages urgent and life-threatening medical conditions at any hour of the day or night.</p>
            <a href={`tel:${EMERGENCY_TEL}`} className="mt-8 inline-flex items-center gap-2 rounded-full bg-red-600 px-8 py-3.5 font-semibold text-white transition-colors hover:bg-red-700">
              <Phone size={18} aria-hidden="true" /> Call the emergency desk
            </a>
          </Reveal>
          <Reveal delay={150}>
            <ul className="space-y-3">
              {EMERGENCY.map(e => (
                <li key={e} className="flex items-center gap-4 rounded-2xl border border-white/20 bg-white/5 px-5 py-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-lilac-500 text-navy-900"><Check size={16} strokeWidth={3} aria-hidden="true" /></span>
                  {e}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* Visit */}
      <section className="mx-auto max-w-7xl px-4 py-24">
        <Reveal className="rounded-3xl bg-lilac-500 p-10 text-navy-900 md:flex md:items-center md:justify-between md:gap-10 md:p-14">
          <div>
            <h2 className="font-display text-5xl font-bold leading-none md:text-6xl">Visit Srishti Hospital</h2>
            <p className="mt-5 flex items-start gap-2 text-lg"><MapPin size={22} aria-hidden="true" className="mt-0.5 shrink-0" />{ADDRESS}</p>
            <p className="mt-2 flex flex-wrap items-center gap-x-6 gap-y-1 text-lg font-semibold">
              <a href={`tel:${HELPLINE.tel}`} className="inline-flex items-center gap-2 underline"><Phone size={18} aria-hidden="true" /> Patient helpline {HELPLINE.display}</a>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`Srishti Hospital ${ADDRESS}`)}`} target="_blank" rel="noopener noreferrer" className="underline">Get directions</a>
            </p>
          </div>
          <div className="mt-8 flex flex-wrap gap-3 md:mt-0">
            <Link href="/appointments/new" className="group inline-flex items-center gap-2 rounded-full bg-navy-900 px-7 py-3.5 font-semibold text-white transition-colors hover:bg-navy-700">
              Book an appointment <ArrowRight size={18} aria-hidden="true" className="transition group-hover:translate-x-1.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}