"use client";
import HomeServices from "./HomeServices";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowRight, CalendarDays, Check, FileText, FlaskConical, Globe, HeartPulse, type LucideIcon } from "lucide-react";

const SERVICES: {
  title: string; image: string; href: string; text: string; points: string[]; icon: LucideIcon;
}[] = [
  {
    title: "Appointments", image: "/services/appointments.jpg", href: "/appointments/new", icon: CalendarDays,
    text: "Choose a doctor and a time that suits you. Your booking is confirmed straight away.",
    points: ["Pick your doctor and an open time slot", "See your booking under My appointments", "Cancel online if plans change"],
  },
  {
    title: "Tests", image: "/services/tests.jpg", href: "/services?type=TEST", icon: FlaskConical,
    text: "Book lab tests and scans at the hospital, or ask for a sample to be collected at home.",
    points: ["Hospital visit or home collection", "Choose a date and time that suit you", "See it under My appointments"],
  },
  {
    title: "Treatments", image: "/services/treatments.jpg", href: "/services?type=TREATMENT", icon: HeartPulse,
    text: "Browse the treatments we offer and book a consultation to plan your care with a specialist.",
    points: ["Clear descriptions of each treatment", "Consult the right specialist", "Follow-up visits in one place"],
  },
  {
    title: "My reports", image: "/services/reports.jpg", href: "/dashboard/documents", icon: FileText,
    text: "Your reports and documents are stored securely. Only you and your care team can open them.",
    points: ["Download reports anytime", "Private, protected files", "Added by the hospital when ready"],
  },
  {
    title: "International patients", image: "/services/international.jpg", href: "/international", icon: Globe,
    text: "Travelling for treatment? Tell us what you need and when. Our team will reply.",
    points: ["Send an enquiry from anywhere", "Ask about treatment or a second opinion", "Our team replies by email or phone"],
  },
];
function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible] as const;
}

function Row({ s, flip }: { s: (typeof SERVICES)[number]; flip: boolean }) {
  const [ref, visible] = useReveal<HTMLLIElement>();
  const [failed, setFailed] = useState(false);
  const imgFrom = flip ? "translate-x-16" : "-translate-x-16";
  const txtFrom = flip ? "-translate-x-16" : "translate-x-16";
  const shown = "translate-x-0 opacity-100";

  return (
    <li ref={ref} className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
      {/* Image */}
      <div className={`relative transition duration-1000 ${flip ? "md:order-2" : ""} ${visible ? shown : `${imgFrom} opacity-0`}`}>
        <div className={`absolute -bottom-4 h-full w-full rounded-3xl bg-lilac-200 ${flip ? "-left-4" : "-right-4"}`} />
        <div className="group relative aspect-[4/3] overflow-hidden rounded-3xl bg-navy-900 shadow-xl">
          {failed ? (
            <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-700 to-navy-900 text-lilac-200">
              <span className="absolute -right-16 -top-16 h-56 w-56 rounded-full border-[24px] border-white/10" />
              <s.icon size={72} strokeWidth={1.5} aria-hidden="true" />
            </div>
          ) : (
            <Image src={s.image} alt={s.title} fill sizes="(min-width: 768px) 50vw, 100vw"
              onError={() => setFailed(true)}
              className="object-cover transition duration-700" />
          )}
        </div>
      </div>

      {/* Text */}
      <div className={`transition delay-200 duration-1000 ${visible ? shown : `${txtFrom} opacity-0`}`}>
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-200 text-navy-700">
          <s.icon size={26} strokeWidth={1.5} aria-hidden="true" />
        </span>
        <h3 className="mt-4 font-display text-5xl font-bold text-navy-700">{s.title}</h3>
        <p className="mt-3 max-w-lg text-lg text-ink/75">{s.text}</p>
        <ul className="mt-5 space-y-2">
          {s.points.map(p => (
            <li key={p} className="flex items-center gap-3 text-ink/85">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white">
                <Check size={12} strokeWidth={3.5} aria-hidden="true" />
              </span>
              {p}
            </li>
          ))}
        </ul>
        <Link href={s.href} className="group/link mt-7 inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-3 font-semibold text-white transition hover:bg-navy-900">
          Explore {s.title.toLowerCase()}
          <ArrowRight size={16} strokeWidth={2.5} className="transition group-hover/link:translate-x-1.5" aria-hidden="true" />
        </Link>
      </div>
    </li>
  );
}

export default function Services() {
  const [headRef, headVisible] = useReveal<HTMLDivElement>();
  const [moreRef, moreVisible] = useReveal<HTMLDivElement>();

  return (
    <section className="relative overflow-hidden py-20">
      <div className="animate-spin-slow absolute -right-40 -top-40 h-[420px] w-[420px] rounded-full border-[36px] border-lilac-200 border-t-lilac-500/50" />
      <div className="relative mx-auto max-w-7xl px-4">
        <div ref={headRef} className={`transition duration-700 ${headVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
          <h2 className="font-display text-5xl font-bold text-navy-700 md:text-6xl">Everything you need, in one account</h2>
          <p className="mt-2 max-w-xl text-ink/70">From booking a visit to downloading your reports, manage your care without queues or phone calls.</p>
        </div>

        <HomeServices />
        <ol className="mt-16 space-y-24">
          {SERVICES.map((s, i) => <Row key={s.title} s={s} flip={i % 2 === 1} />)}
        </ol>

        <div ref={moreRef} className={`mt-24 text-center transition duration-700 ${moreVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
          <p className="text-ink/70">Looking for something specific?</p>
          <Link href="/services"
            className="group mt-4 inline-flex items-center gap-3 rounded-full border-2 border-navy-700 px-9 py-4 font-display text-2xl font-bold text-navy-700 transition hover:bg-navy-700 hover:text-white">
            Load more services
            <ArrowDown size={22} strokeWidth={2.5} className="transition group-hover:translate-y-1" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
