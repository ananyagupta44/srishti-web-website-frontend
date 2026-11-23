"use client";
import { useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "./Reveal";

// Taken from the hospital's information email. Confirm names, years and certificates with the hospital.
// "big" is the large text at the bottom of each card: the year where the email gives one, otherwise a short word.
const AWARDS = [
  { source: "GHP London", big: "2026", text: "Awarded by GHP London" },
  { source: "GHP London", big: "2025", text: "Awarded by GHP London" },
  { source: "Governor of Rajasthan", big: "Pioneer", text: "Recognised as a Pioneer in Healthcare by the Hon’ble Governor of Rajasthan" },
  { source: "GHW", big: "Excellence", text: "Honoured for Excellence in Healthcare by GHW" },
  { source: "Bharat Samman", big: "Bharat Samman", text: "Awarded to the hospital’s visionary CEO" },
  { source: "Digital Health", big: "First", text: "Recognised as the first hospital in Rajasthan to adopt Digital Health" },
  { source: "NABH", big: "NABH", text: "Accredited by the National Accreditation Board for Hospitals & Healthcare Providers" },
];

function Rosette() {
  return (
    <svg width="56" height="68" viewBox="0 0 56 68" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-navy-700/60">
      <circle cx="28" cy="24" r="21" />
      <circle cx="28" cy="24" r="14" className="fill-lilac-200/70" />
      <path d="M21 24.5l5 5 9-10" />
      <path d="M17 41L10 60l9-4 4 7 5-17" />
      <path d="M39 41l7 19-9-4-4 7-5-17" />
    </svg>
  );
}

export default function Awards() {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  function update() {
    const el = track.current;
    if (el) setEdge({ start: el.scrollLeft < 8, end: el.scrollLeft >= el.scrollWidth - el.clientWidth - 8 });
  }
  const scrollBy = (dir: 1 | -1) => track.current?.scrollBy({ left: dir * 450, behavior: "smooth" });
  const arrow = "flex h-12 w-12 items-center justify-center rounded-full border border-navy-700/30 bg-white text-navy-700 transition-colors hover:bg-navy-700 hover:text-white disabled:pointer-events-none disabled:opacity-30";

  return (
    <section aria-labelledby="awards-title" className="bg-mist py-24">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal className="flex flex-wrap items-center gap-x-14 gap-y-4">
          <h2 id="awards-title" className="font-display text-5xl text-navy-700 md:text-6xl">Awards &amp; Recognition</h2>
          <p className="max-w-md text-ink/65">Recognitions that reflect our commitment to clinical excellence, innovation and quality care.</p>
          <div className="ml-auto flex gap-3">
            <button onClick={() => scrollBy(-1)} disabled={edge.start} aria-label="Previous awards" className={arrow}><ChevronLeft size={20} strokeWidth={1.5} aria-hidden="true" /></button>
            <button onClick={() => scrollBy(1)} disabled={edge.end} aria-label="Next awards" className={arrow}><ChevronRight size={20} strokeWidth={1.5} aria-hidden="true" /></button>
          </div>
        </Reveal>

        <ul ref={track} onScroll={update} tabIndex={0} aria-label="Awards"
          className="mt-12 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-6 outline-none focus-visible:ring-2 focus-visible:ring-lilac-500">
          {AWARDS.map((a, i) => (
            <li key={a.source + a.big + i} className="w-[min(86vw,430px)] shrink-0 snap-start">
              <div className="flex h-full min-h-[320px] flex-col rounded-3xl bg-white p-9 transition-shadow duration-500 hover:shadow-[0_18px_40px_rgba(13,69,128,0.14)]">
                <p className="text-sm text-lilac-600">{a.source}</p>
                <p className="mt-3 text-xl leading-snug text-ink">{a.text}</p>
                <div className="mt-auto flex items-end justify-between gap-4 pt-8">
                  <p className="font-display text-5xl leading-none text-lilac-600 md:text-6xl">{a.big}</p>
                  <Rosette />
                </div>
              </div>
            </li>
          ))}
        </ul>

        <p className="mt-6 text-sm text-ink/55">GHP describes its awards as a platform recognising healthcare and pharmaceutical innovators and leaders.</p>
      </div>
    </section>
  );
}