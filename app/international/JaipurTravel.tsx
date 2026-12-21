"use client";
import { useCare } from "./language";
import { ArrowUpRight, BedDouble, CalendarDays, Clock, FileText, Plane } from "@/components/icons";
import Reveal from "@/components/Reveal";
import { SITE } from "@/lib/site";
import JaipurGallery from "./JaipurGallery";
import "./JaipurTravel.css";

const benefits = [
  { icon: CalendarDays, title: "Plan before you fly", text: "Request a treatment estimate and arrange your appointments before booking flights." },
  { icon: BedDouble, title: "Room for your family", text: "Choose a private room or suite so your family can stay close during treatment." },
  { icon: FileText, title: "Reports wherever you are", text: "Access your reports online during your stay and after you return home." },
];

// Estimated driving distances and times to central Jaipur, rounded from Rome2Rio.
const airports = [
  { city: "Jaipur", code: "JAI", km: 12, time: "15 min" },
  { city: "Delhi", code: "DEL", km: 250, time: "3 hr 40 min" },
  { city: "Ahmedabad", code: "AMD", km: 640, time: "9 hr 15 min" },
  { city: "Chandigarh", code: "IXC", km: 465, time: "5 hr 50 min" },
];

export default function JaipurTravel() {
  const { tr } = useCare();
  return (
    <>
      <section id="jaipur" className="scroll-mt-36 overflow-hidden bg-linear-to-br from-[#fff2e8] via-[#fff8f6] to-lilac-50">
        <div className="mx-auto grid max-w-7xl items-center gap-10 pl-4 pr-14 sm:pr-[4.5rem] min-[1360px]:pr-4 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 lg:py-24">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.21em] text-[#a34352]">
              <span className="h-px w-10 bg-current" /> {tr("The Pink City")}
            </p>
            <h2 className="mt-4 font-display text-4xl font-bold leading-[1.07] text-navy-700 sm:text-5xl xl:text-6xl">
              {tr("Why choose Jaipur for treatment?")}
            </h2>
            <ul className="mt-8 space-y-5">
              {benefits.map(({ icon: Icon, title, text }) => (
                <li key={title} className="flex gap-4">
                  <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white text-[#a34352] shadow-sm ring-1 ring-rose-900/10">
                    <Icon size={23} aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-semibold text-navy-900">{tr(title)}</h3>
                    <p className="mt-1 max-w-md text-ink/75">{tr(text)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <JaipurGallery />
        </div>
      </section>

      <section id="airports" className="scroll-mt-36 overflow-hidden bg-linear-to-br from-navy-900 via-navy-700 to-[#513978] py-16 text-white lg:py-20">
        <div className="mx-auto max-w-7xl pl-4 pr-14 sm:pr-[4.5rem] min-[1360px]:pr-4">
          <div className="jaipur-flight flex items-center justify-between gap-6">
            <div>
              <h2 className="font-display text-4xl font-bold md:text-5xl">{tr("Airport distances & drive times")}</h2>
              <p className="mt-3 max-w-xl text-lg text-white/85">
                {tr("Distances and drive times are estimates to central Jaipur. Traffic can change your journey time. Select an airport for directions to Srishti Hospital in Jagatpura.")}
              </p>
            </div>
            <svg className="hidden w-[34%] overflow-visible lg:block" viewBox="0 0 400 120" fill="none" aria-hidden="true">
              <path d="M12 92 Q180 -38 370 76" stroke="#e6d3f2" strokeWidth="1.6" strokeDasharray="5 6" />
              <circle cx="12" cy="92" r="5" fill="#fff" />
              <g className="jaipur-plane" fill="#fff">
                <path d="M21 0 Q21 -3 14 -3 H6 L-6 -18 H-11 L-5 -3 H-14 L-19 -9 H-22 L-19 0 L-22 9 H-19 L-14 3 H-5 L-11 18 H-6 L6 3 H14 Q21 3 21 0" />
              </g>
            </svg>
          </div>
          <ul className="mt-9 grid min-[350px]:grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {airports.map(({ city, code, km, time }, index) => {
              const closest = code === "JAI";
              const params = new URLSearchParams({
                api: "1",
                origin: `${city} Airport (${code}), India`,
                destination: `Srishti Hospital, ${SITE.address}, India`,
                travelmode: "driving",
              });
              return (
                <li key={code}>
                  <Reveal delay={index * 90}>
                    <a
                      href={`https://www.google.com/maps/dir/?${params}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`group block rounded-2xl text-navy-900 transition-transform duration-300 motion-safe:hover:-translate-y-2 focus-visible:outline-navy-700 focus-visible:-outline-offset-4 jaipur-ticket ${closest ? "bg-[#ffddca]" : "bg-white"}`}
                    >
                      <div className="px-3 pt-4 pb-3 sm:px-6 sm:pt-5 sm:pb-4">
                        <div className="flex h-6 items-center justify-between">
                          <span className="inline-flex items-center gap-1 text-xs font-semibold tracking-wider sm:gap-2 sm:text-sm">
                            <Plane size={18} aria-hidden="true" /> {code}
                          </span>
                          {closest && <span className="rounded-full bg-navy-900 px-1.5 py-1 text-[10px] font-semibold text-white sm:px-3 sm:text-xs">{tr("Closest")}</span>}
                        </div>
                        <h3 className="mt-3 font-display text-base sm:text-2xl font-semibold">{tr(city)}</h3>
                        <p className="mt-1 font-display text-4xl sm:text-5xl font-bold">
                          <span className="sr-only">{tr("Approximately")} </span>{km} <span className="text-xl">{tr("km")}</span>
                        </p>
                        <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-navy-700 sm:gap-2 sm:text-base">
                          <Clock size={16} aria-hidden="true" />
                          <span className="sr-only">{tr("Estimated drive time")}</span> {tr(time)}
                        </p>
                      </div>
                      <div className="mx-3 flex h-16 items-center justify-between gap-1 border-t-2 border-dashed border-navy-700/20 text-xs sm:mx-5 sm:text-sm font-semibold">
                        {tr("Route to hospital")}
                        <span className="grid size-7 shrink-0 sm:size-9 place-items-center rounded-full bg-navy-900 text-white transition-colors group-hover:bg-lilac-600">
                          <ArrowUpRight size={18} aria-hidden="true" />
                        </span>
                      </div>
                    </a>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    </>
  );
}