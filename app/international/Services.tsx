"use client";
import { useCare } from "./language";
import Image from "next/image";
import { ChevronRight } from "@/components/icons";
import ServiceLink from "./ServiceLink";

// `kind` must match an id in TYPES inside EnquiryForm.tsx.
const SERVICES = [
  { title: "Request an estimate", kind: "ESTIMATE", image: "/services/reports.jpg" },
  { title: "Plan your visit", kind: "APPOINTMENT", image: "/services/appointments.jpg" },
  { title: "Help desk & FAQs", kind: "GENERAL", image: "/services/international.jpg" },
  { title: "Insurance partner network", kind: "GENERAL", image: "/services/treatments.jpg" },
];

export default function Services() {
  const { tr } = useCare();
  return (
    <section id="services" className="scroll-mt-36 bg-lilac-50 py-20">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">{tr("International patient services")}</h2>

        <div className="mt-10 grid overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-navy-700/5 sm:grid-cols-2 lg:grid-cols-4">
          {SERVICES.map((s, i) => (
            <div key={s.title} className="grid grid-cols-2 sm:grid-cols-1 lg:col-span-2 lg:grid-cols-2">
              <div className={`relative aspect-[4/3] bg-lilac-200 ${i % 2 ? "order-2 sm:order-none" : ""} ${i >= 2 ? "lg:order-2" : ""}`}>
                <Image src={s.image} alt="" fill sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 50vw" className="object-cover" />
              </div>
              <ServiceLink kind={s.kind} className="group flex aspect-[4/3] flex-col items-center justify-center gap-4 px-3 text-center text-navy-700">
                <span className="font-display text-2xl font-bold leading-tight md:text-3xl">{tr(s.title)}</span>
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  {tr("Send an enquiry")}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-700 text-white transition-transform group-hover:translate-x-1"><ChevronRight size={18} aria-hidden="true" /></span>
                </span>
              </ServiceLink>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
