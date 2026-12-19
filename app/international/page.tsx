import type { Metadata } from "next";
import { connection } from "next/server";
import { Building2, MapPin, Phone } from "@/components/icons";
import Welcome from "./Welcome";
import WorldMap from "./WorldMap";
import Highlights from "./Highlights";
import WhySrishti from "./WhySrishti";
import Services from "./Services";
import JaipurTravel from "./JaipurTravel";
import Journey from "./Journey";
import EnquiryForm from "./EnquiryForm";
import { getDepartments } from "@/lib/data";
import { nextDates } from "@/lib/slots";
import { SITE } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "International patients | Srishti Hospital",
  description: "Planning treatment in Jaipur? Send an enquiry to Srishti Hospital.",
};

export default async function InternationalPage() {
  await connection();
  const departments = await getDepartments();
  const minDate = nextDates(1)[0];

  return (
    <>
      {/* 1. World map hero: the map comes first, with only a few words on top */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_71%_45%,rgba(255,255,255,0.14),transparent_70%)]" />
        <div className="relative mx-auto max-w-[1400px]">
          <div className="px-2 pt-10 sm:pt-14"><WorldMap /></div>

          <div className="relative px-4 pb-4 pt-8 lg:absolute lg:bottom-12 lg:left-10 lg:max-w-md lg:p-0">
            <div aria-hidden="true" className="pointer-events-none absolute -inset-x-10 -inset-y-12 -z-10 hidden bg-[radial-gradient(closest-side,rgba(7,24,48,0.92),transparent)] lg:block" />
            <Welcome />
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight md:text-4xl">Care in Jaipur, for patients worldwide.</h1>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#enquiry" className="rounded-full bg-lilac-500 px-8 py-3.5 font-semibold text-navy-900 transition-colors hover:bg-lilac-200">Send an enquiry</a>
              <a href={`tel:${SITE.helplineTel}`} className="inline-flex items-center gap-2 rounded-full border border-white/50 px-6 py-3 font-semibold hover:bg-white/10"><Phone size={18} aria-hidden="true" /> {SITE.helplineDisplay}</a>
            </div>
          </div>
        </div>

        <div className="h-14" />
      </section>

      {/* Headline facts, overlapping the bottom of the hero */}
      <Highlights />

      {/* 2. Why choose Srishti */}
      <WhySrishti departments={departments} />

      {/* 3. Services, each tile jumps to the form below */}
      <Services />

      {/* 4. Treatment journey */}
      <Journey />
      <JaipurTravel />

      {/* 5. Enquiry form */}
      <section id="enquiry" className="scroll-mt-36 bg-lilac-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div id="help" className="scroll-mt-36">
            <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">Send us your enquiry</h2>
            <p className="mt-4 max-w-md text-lg text-ink/75">Tell us what you need and where you are. We will reply by email or phone.</p>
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
