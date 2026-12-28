"use client";

import { Building2, MapPin, Phone } from "@/components/icons";
import type { Dept } from "@/lib/data";
import { SITE } from "@/lib/site";
import HospitalEmail from "@/components/HospitalEmail";
import { useCare } from "./language";
import type { Story } from "@/lib/content";
import CareNav from "./CareNav";
import FeaturedDepartments from "./FeaturedDepartments";
import PatientStories from "./PatientStories";
import WorldMap from "./WorldMap";
import Highlights from "./Highlights";
import WhySrishti from "./WhySrishti";
import Services from "./Services";
import JaipurTravel from "./JaipurTravel";
import Journey from "./Journey";
import EnquiryForm from "./EnquiryForm";

export default function InternationalCare({ departments, minDate, stories, sample }: {
  departments: Dept[]; minDate: string; stories: Story[]; sample: boolean;
}) {
  const { tr } = useCare();
  return (
    <>
      <CareNav />
      <WorldMap />
      <Highlights />
      <WhySrishti />
      <FeaturedDepartments departments={departments} />
      <Services />
      <Journey />
      <PatientStories stories={stories} sample={sample} />
      <JaipurTravel />

      <section id="enquiry" className="scroll-mt-36 bg-lilac-50 py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div id="help" className="scroll-mt-36">
            <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">{tr("Send us your enquiry")}</h2>
            <p className="mt-4 max-w-md text-lg text-ink/75">{tr("Tell us what you need and where you are. We will reply by email or phone.")}</p>
            <div className="mt-10 rounded-2xl bg-white p-6 ring-1 ring-navy-700/10">
              <p className="flex items-start gap-3 text-ink/80"><MapPin size={20} aria-hidden="true" className="mt-0.5 shrink-0 text-lilac-600" />{SITE.address}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-6 gap-y-1 font-semibold text-navy-700">
                <a href={`tel:${SITE.helplineTel}`} className="inline-flex items-center gap-2 underline"><Phone size={16} aria-hidden="true" /> {tr("Patient helpline")} <bdi>{SITE.helplineDisplay}</bdi></a>
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline">{tr("Get directions")}</a>
              </p>
              <HospitalEmail className="mt-3 font-medium text-navy-700 underline" />
              <p className="mt-3 flex items-center gap-2 text-sm text-ink/70"><Building2 size={16} aria-hidden="true" /> {tr("Emergency care is open 24×7.")}</p>
            </div>
          </div>
          <div className="lg:sticky lg:top-36 lg:h-fit"><EnquiryForm departments={departments} minDate={minDate} /></div>
        </div>
      </section>
    </>
  );
}
