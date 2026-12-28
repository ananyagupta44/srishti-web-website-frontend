"use client";
import { useCare } from "./language";
import { useEffect, useState } from "react";
import Image from "next/image";
import LogoImage from "./LogoImage";

export type Feature = {
  short: string;      // label on a collapsed panel
  stat: string;       // big number or word on the open panel
  statLabel: string;
  title: string;
  text: string;
  image: string;
  alt: string;
  logo?: string;      // optional logo badge shown on the open panel
  logoAlt?: string;
};

const DELAY = 5000;
const CSS = `
@keyframes fp-progress{from{transform:scaleX(0)}to{transform:scaleX(1)}}
@media (prefers-reduced-motion:reduce){.fp-bar{display:none}}
`;

// Expanding panels: hover, tap, or use the keyboard to open one. They also open one by one on their own until you interact.
export default function FeaturePanels({ features }: { features: Feature[] }) {
  const { tr } = useCare();
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true);

  useEffect(() => {
    if (!auto) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setActive(a => (a + 1) % features.length), DELAY);
    return () => clearTimeout(t);
  }, [active, auto, features.length]);

  const pick = (i: number) => { setAuto(false); setActive(i); };

  return (
    <div>
      <style>{CSS}</style>
      <div className="flex flex-col gap-3 lg:h-[540px] lg:flex-row">
        {features.map((f, i) => {
          const on = i === active;
          return (
            <button key={f.title} type="button" aria-expanded={on} onClick={() => pick(i)} onMouseEnter={() => pick(i)} onFocus={() => pick(i)}
              className={`relative overflow-hidden rounded-3xl bg-navy-900 text-left text-white outline-none transition-[height,flex-grow] duration-500 ease-out focus-visible:ring-4 focus-visible:ring-lilac-500 ${on ? "h-[420px] lg:h-auto lg:flex-[3.6]" : "h-24 lg:h-auto lg:flex-1"}`}>
              <Image src={f.image} alt={f.alt} fill sizes="(min-width: 1024px) 60vw, 100vw"
                className={`object-cover transition-transform duration-700 ease-out ${on ? "scale-100" : "scale-110"}`} />
              <span aria-hidden="true" className={`absolute inset-0 transition-colors duration-500 ${on ? "bg-gradient-to-t from-navy-900/90 via-navy-900/30 to-navy-900/5" : "bg-navy-900/60"}`} />

              <span className="absolute left-5 top-4 font-display text-xl font-bold text-lilac-200">0{i + 1}</span>

              {f.logo && (
                <span className={`absolute right-4 top-4 rounded-xl bg-white p-2 shadow-lg transition-opacity duration-300 ${on ? "opacity-100 delay-200" : "opacity-0"}`}>
                  <LogoImage src={f.logo} alt={f.logoAlt ?? ""} className="h-14 w-14" />
                </span>
              )}

              {/* collapsed label */}
              <span className={`absolute bottom-5 left-5 right-5 font-display text-xl font-bold leading-tight transition-opacity duration-300 lg:right-auto lg:[writing-mode:vertical-rl] lg:rotate-180 lg:text-2xl ${on ? "opacity-0" : "opacity-100 delay-200"}`}>
                {tr(f.short)}
              </span>

              {/* open content */}
              <span className={`absolute inset-x-0 bottom-0 block p-6 transition-all duration-500 md:p-8 ${on ? "translate-y-0 opacity-100 delay-150" : "pointer-events-none translate-y-4 opacity-0"}`}>
                <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-display text-4xl font-bold leading-none text-lilac-500 sm:text-6xl md:text-7xl">{tr(f.stat)}</span>
                  <span className="text-sm font-semibold uppercase tracking-wider text-white/80">{tr(f.statLabel)}</span>
                </span>
                <span className="mt-4 block max-w-md font-display text-2xl font-bold leading-tight md:text-3xl">{tr(f.title)}</span>
                <span className="mt-2 block max-w-md text-white/85">{tr(f.text)}</span>
              </span>

              {on && auto && (
                <span aria-hidden="true" className="fp-bar absolute inset-x-0 bottom-0 h-1 origin-left bg-lilac-500"
                  style={{ animation: `fp-progress ${DELAY}ms linear forwards` }} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
