"use client";
import { useCare } from "./language";
import { useState } from "react";
import { Check, ChevronLeft, ChevronRight, ClipboardCheck, FileText, HeartPulse, Plane, Send, Stethoscope, type IconType } from "@/components/icons";
import ServiceLink from "./ServiceLink";

// Placeholder wording: edit to match Srishti's real process.
// x / y: position of the stop on the road canvas. at: distance of the stop along the road (see ROAD).
const STOPS: { icon: IconType; title: string; text: string; you: string; we: string; x: number; y: number; at: number }[] = [
  { icon: Send, title: "Send your enquiry", text: "Tell us what you need, where you are and when you hope to travel.", you: "Fill in the short enquiry form.", we: "Receive it and pass it to the right team.", x: 230, y: 70, at: 130 },
  { icon: ClipboardCheck, title: "Hear from our team", text: "We reply to your questions by email or phone.", you: "Keep your email and phone handy.", we: "Reply with answers and the next steps.", x: 640, y: 70, at: 540 },
  { icon: FileText, title: "Plan your visit", text: "Agree a date, then book your consultation with the doctor.", you: "Choose a date that suits you.", we: "Book your consultation with the doctor.", x: 640, y: 290, at: 1316 },
  { icon: Plane, title: "Travel to Jaipur", text: "Make your way to Srishti Hospital. Our helpline can guide you.", you: "Arrange your travel.", we: "Guide you by helpline and directions.", x: 230, y: 290, at: 1726 },
  { icon: Stethoscope, title: "Consultation and care", text: "Meet your doctor, get tests and treatment at Srishti.", you: "Meet your doctor and share your history.", we: "Run tests and begin treatment as advised.", x: 230, y: 510, at: 2282 },
  { icon: HeartPulse, title: "Recovery and follow-up", text: "Your appointments and reports stay in your online account.", you: "Check reports and book follow-ups online.", we: "Keep your records safe in your account.", x: 640, y: 510, at: 2692 },
];
const W = 1000, H = 600, TOTAL = 2932;
// One continuous road in three rows: left to right, a U-turn on the right, right to left, a U-turn on the left, left to right again.
const ROAD = "M100 70H880C980 70 980 290 880 290H100C0 290 0 510 100 510H880";

function Detail({ i, onPrev, onNext }: { i: number; onPrev: () => void; onNext: () => void }) {
  const { tr } = useCare();
  const s = STOPS[i];
  const last = i === STOPS.length - 1;
  return (
    <div>
      <p aria-hidden="true" className="font-display text-7xl font-bold leading-none text-lilac-500">0{i + 1}</p>
      <div className="mt-3">
        <h3 className="font-display text-3xl font-bold leading-tight">{tr(s.title)}</h3>
        <p className="mt-2 text-lg text-white/85">{tr(s.text)}</p>
        <div className="mt-5 grid gap-3">
          <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-lilac-200">{tr("You")}</p><p className="mt-1">{tr(s.you)}</p></div>
          <div className="rounded-2xl bg-white/10 p-4"><p className="text-xs font-semibold uppercase tracking-wider text-lilac-200">{tr("We")}</p><p className="mt-1">{tr(s.we)}</p></div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={onPrev} disabled={i === 0} aria-label={tr("Previous stop")}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 transition hover:bg-white/10 disabled:opacity-30"><ChevronLeft size={20} aria-hidden="true" /></button>
          <button type="button" onClick={onNext} disabled={last} aria-label={tr("Next stop")}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-lilac-500 text-navy-900 transition hover:bg-lilac-200 disabled:opacity-30"><ChevronRight size={20} aria-hidden="true" /></button>
          <span className="text-sm text-white/70">{tr("Step")} {i + 1} / {STOPS.length}</span>
          {(i === 0 || last) && (
            <ServiceLink kind="TREATMENT" className="ml-auto rounded-full bg-white px-6 py-2.5 font-semibold text-navy-700 transition-colors hover:bg-lilac-200">{tr("Send an enquiry")}</ServiceLink>
          )}
        </div>
      </div>
    </div>
  );
}

export default function Journey() {
  const { tr } = useCare();
  const [active, setActive] = useState(0);
  const go = (n: number) => setActive(Math.max(0, Math.min(STOPS.length - 1, n)));
  const prev = () => go(active - 1);
  const next = () => go(active + 1);

  return (
    <section id="journey" className="scroll-mt-36 bg-white py-20">
      <div className="mx-auto max-w-7xl px-4">
        <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">{tr("Your treatment journey")}</h2>
        <p className="mt-4 max-w-xl text-lg text-ink/75">{tr("Six stops from your first message to follow-up care. Pick a stop to see what happens.")}</p>

        {/* DESKTOP: road map */}
        <div className="mt-14 hidden items-center gap-8 lg:grid lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] xl:gap-12">
          <div className="pb-12">
          <div className="relative aspect-[1000/600]">
            <svg viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="absolute inset-0 h-full w-full">
              <path d={ROAD} pathLength={TOTAL} fill="none" strokeWidth="26" strokeLinecap="round" className="stroke-lilac-200" />
              <path d={ROAD} pathLength={TOTAL} fill="none" strokeWidth="2.5" strokeLinecap="round" strokeDasharray="6 18" className="stroke-white" />
              <path d={ROAD} pathLength={TOTAL} fill="none" strokeWidth="10" strokeLinecap="round" className="stroke-navy-700 transition-[stroke-dasharray] duration-700 ease-out motion-reduce:transition-none"
                style={{ strokeDasharray: `${STOPS[active].at} ${TOTAL}` }} />
            </svg>

            <ol className="absolute inset-0">
              {STOPS.map((s, i) => {
                const done = i < active, on = i === active;
                return (
                  <li key={s.title} className="absolute" style={{ left: `${(s.x / W) * 100}%`, top: `${(s.y / H) * 100}%` }}>
                    <button type="button" onClick={() => go(i)} aria-current={on ? "step" : undefined}
                      className="group absolute left-0 top-0 flex w-44 -translate-x-1/2 -translate-y-6 flex-col items-center gap-2 outline-none">
                      <span className={`relative flex h-12 w-12 items-center justify-center rounded-full ring-4 ring-white transition-all duration-300 group-focus-visible:ring-lilac-500 ${on ? "scale-125 bg-lilac-500 text-navy-900" : done ? "bg-navy-700 text-white" : "border-2 border-navy-700/70 bg-white text-navy-700 shadow-md group-hover:scale-110 group-hover:border-navy-700"}`}>
                        {on && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-lilac-500/50 motion-reduce:hidden" />}
                        <span className="relative">{done ? <Check size={22} strokeWidth={3} aria-hidden="true" /> : <s.icon size={22} aria-hidden="true" />}</span>
                      </span>
                      <span className={`text-center font-display text-lg font-bold leading-tight transition-colors xl:text-xl ${on ? "mt-1 text-navy-700" : "text-navy-700/70 group-hover:text-navy-700"}`}>{tr(s.title)}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
          </div>

          <div className="self-center rounded-3xl bg-navy-900 p-8 text-white shadow-xl lg:min-h-[26rem]">
            {/* All details sit in the same grid cell, so the card never resizes or remounts; they just cross-fade. */}
            <div className="grid" aria-live="polite">
              {STOPS.map((s, i) => (
                <div key={s.title} inert={i !== active} aria-hidden={i !== active}
                  className={`col-start-1 row-start-1 transition-all duration-500 ease-out motion-reduce:transition-none ${i === active ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0"}`}>
                  <Detail i={i} onPrev={prev} onNext={next} />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* MOBILE: vertical stepper */}
        <ol className="mt-10 lg:hidden">
          {STOPS.map((s, i) => {
            const done = i < active, on = i === active, last = i === STOPS.length - 1;
            return (
              <li key={s.title} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <button type="button" onClick={() => go(i)} aria-label={tr("Step") + " " + (i + 1) + " · " + tr(s.title)} aria-current={on ? "step" : undefined}
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors ${on ? "bg-lilac-500 text-navy-900 ring-4 ring-lilac-200" : done ? "bg-navy-700 text-white" : "border-2 border-navy-700/40 bg-white text-navy-700"}`}>
                    {done ? <Check size={20} strokeWidth={3} aria-hidden="true" /> : <s.icon size={20} aria-hidden="true" />}
                  </button>
                  {!last && <span aria-hidden="true" className={`my-1 min-h-6 flex-1 ${i < active ? "w-1 rounded bg-navy-700" : "w-0 border-l-2 border-dashed border-navy-700/30"}`} />}
                </div>
                <div className="min-w-0 flex-1 pb-7">
                  <button type="button" onClick={() => go(i)} className="flex min-h-11 w-full items-center text-left">
                    <span className={`font-display text-2xl font-bold leading-tight ${on ? "text-navy-700" : "text-navy-700/70"}`}>{tr(s.title)}</span>
                  </button>
                  <div inert={!on} className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none ${on ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                    <div className="overflow-hidden">
                    <div className="mt-2 rounded-2xl bg-navy-900 p-5 text-white">
                      <p className="text-white/90">{tr(s.text)}</p>
                      <div className="mt-4 space-y-2 text-sm">
                        <p><span className="font-semibold text-lilac-200">{tr("You")}: </span>{tr(s.you)}</p>
                        <p><span className="font-semibold text-lilac-200">{tr("We")}: </span>{tr(s.we)}</p>
                      </div>
                      <div className="mt-5 flex items-center gap-3">
                        <button type="button" onClick={prev} disabled={i === 0} aria-label={tr("Previous stop")} className="flex h-10 w-10 items-center justify-center rounded-full border border-white/40 disabled:opacity-30"><ChevronLeft size={18} aria-hidden="true" /></button>
                        <button type="button" onClick={next} disabled={last} aria-label={tr("Next stop")} className="flex h-10 w-10 items-center justify-center rounded-full bg-lilac-500 text-navy-900 disabled:opacity-30"><ChevronRight size={18} aria-hidden="true" /></button>
                        {(i === 0 || last) && <ServiceLink kind="TREATMENT" className="ml-auto rounded-full bg-white px-5 py-2 text-sm font-semibold text-navy-700">{tr("Send an enquiry")}</ServiceLink>}
                      </div>
                    </div>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
