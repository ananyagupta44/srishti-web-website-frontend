"use client";
import { useCare } from "./language";
import Link from "next/link";
import Reveal from "@/components/Reveal";
import type { Dept } from "@/lib/data";
import FeaturePanels, { type Feature } from "./FeaturePanels";

// Built from the facts already on the old page. Swap images or add features as you like.
const FEATURES: Feature[] = [
  { short: "NABH-accredited", stat: "100", statLabel: "beds", title: "A NABH-accredited multispecialty hospital", text: "Consultations, diagnostics and treatment under one roof in Jagatpura, Jaipur.", image: "/about/general-ward.jpg", alt: "A general ward at Srishti Hospital", logo: "/logos/nabh.png", logoAlt: "NABH accreditation logo" },
  { short: "Emergency 24×7", stat: "24×7", statLabel: "emergency", title: "Emergency care and a pharmacy that never close", text: "A 24×7 emergency department with ambulance services, plus an in-house pharmacy open round the clock.", image: "/about/emergency.jpg", alt: "The emergency department at Srishti Hospital" },
  { short: "Comfortable rooms", stat: "Suites", statLabel: "and rooms", title: "Comfortable rooms for you and your family", text: "Choose from private suites and deluxe rooms while you are in treatment.", image: "/about/suite-room.jpg", alt: "A suite room at Srishti Hospital" },
  { short: "Online account", stat: "Online", statLabel: "reports", title: "Appointments and reports in your account", text: "Book visits and see your reports online, wherever you are in the world.", image: "/services/reports.jpg", alt: "Online reports" },
  // Add the photo at public/about/building.jpg
  { short: "Infrastructure", stat: "Best", statLabel: "infrastructure", title: "Best infrastructure for your care", text: "A hospital building made for your comfort, safety and recovery.", image: "/about/building.jpg", alt: "The outside of Srishti Hospital" },
];

export default function WhySrishti({ departments }: { departments: Dept[] }) {
  const { tr } = useCare();
  return (
    <section id="why" className="scroll-mt-36 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">{tr("Why patients choose Srishti")}</h2>

        <Reveal>
          <div className="mt-10"><FeaturePanels features={FEATURES} /></div>
        </Reveal>

        {departments.length > 0 && (
          <div className="mt-16 border-t-2 border-navy-700 pt-8">
            <h3 className="font-display text-3xl font-bold text-navy-700">{tr("What we treat")}</h3>
            <ul className="mt-4 flex flex-wrap gap-2">
              {departments.map(d => (
                <li key={d.id}><Link href={`/departments/${d.id}`} className="block rounded-full bg-lilac-50 px-4 py-2 text-sm font-medium text-navy-700 transition-shadow hover:shadow-[0_8px_24px_rgba(13,69,128,0.25)]">{tr(d.name)}</Link></li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </section>
  );
}
