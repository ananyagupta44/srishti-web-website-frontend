"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Globe2, Languages, Phone, Search } from "lucide-react";
import { SITE } from "@/lib/site";
import { LAND_DOTS, DOT_STEP, MAP_BOX as box } from "./worldMapData";
import { useCare, languages, type Locale } from "./language";
import "./WorldMap.css";

const places = [
  { name: "DR Congo", country: "Democratic Republic of the Congo", lang: "fr", lat: -4.32, lon: 15.31, label: [517, 283] },
  { name: "Sri Lanka", country: "Sri Lanka", lang: "si", lat: 7.87, lon: 80.77, label: [736, 255] },
  { name: "Kenya", country: "Kenya", lang: "sw", lat: 0.02, lon: 37.9, label: [620, 281] },
  { name: "Syria", country: "Syria", lang: "ar", lat: 35, lon: 38.5, label: [551, 141] },
  { name: "Iraq", country: "Iraq", lang: "ar", lat: 33, lon: 44, label: [635, 123] },
  { name: "Yemen", country: "Yemen", lang: "ar", lat: 15.5, lon: 48, label: [656, 227] },
  { name: "Sudan", country: "Sudan", lang: "ar", lat: 15.6, lon: 30.2, label: [515, 202] },
] as const;
const project = (lon: number, lat: number) => [(180 + lon) * 1000 / 360, (90 - lat) * 500 / 180];
const [jx, jy] = project(75.79, 26.91);
const at = (x: number, y: number) => ({ left: (x - box.x) / box.w * 100 + "%", top: (y - box.y) / box.h * 100 + "%" });

// LAND_DOTS uses a 1000 × 500 equirectangular projection.
const routes = places.map(p => {
  const [x, y] = project(p.lon, p.lat);
  const controlX = (x + jx) / 2 + (x > jx ? 24 : 0);
  const controlY = Math.min(y, jy) - Math.abs(jx - x) * 0.28;
  const d = `M${x} ${y} Q${controlX} ${controlY} ${jx} ${jy}`;
  return { ...p, x, y, d };
});

export default function WorldMap() {
  const { tr, locale, choose, country } = useCare();
  const [active, setActive] = useState<{ name: string; touch?: boolean } | null>(null);
  const focus = active?.name;
  const map = useRef<HTMLDivElement>(null);
  const preview = routes.find(p => p.name === focus);

  useEffect(() => {
    if (!active?.touch) return;
    const timer = window.setTimeout(() => setActive(null), 3000);
    return () => window.clearTimeout(timer);
  }, [active]);

  function pinEvents(name: string) {
    function hide() {
      setActive(current => current?.name === name ? null : current);
    }
    return {
      onPointerEnter(event: React.PointerEvent) {
        if (event.pointerType !== "touch") setActive({ name });
      },
      onPointerLeave(event: React.PointerEvent) {
        if (event.pointerType !== "touch") hide();
      },
      onPointerDown(event: React.PointerEvent) {
        if (event.pointerType === "touch") setActive({ name, touch: true });
      },
      onFocus(event: React.FocusEvent) {
        if (event.currentTarget.matches(":focus-visible")) setActive({ name });
      },
      onBlur: hide,
      onKeyDown(event: React.KeyboardEvent) {
        if (event.key === "Escape") hide();
      },
    };
  }

  useEffect(() => {
    const element = map.current;
    if (!element) return;
    // On small screens the map can start below the fold. Play once when it comes into view.
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.visible = "true";
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(element);
    return () => {
      observer.disconnect();
      delete element.dataset.visible;
    };
  }, []);
  return (
    <section id="overview" className="care-hero pt-24 text-white md:pt-[7.25rem]" aria-labelledby="care-heading">
      <div className="mx-auto w-[93%] max-w-[1480px]">
        <form action="/doctors" role="search" className="ms-auto flex max-w-md items-center overflow-hidden rounded-xl bg-white/90 text-navy-900 focus-within:ring-2 focus-within:ring-amber-300">
          <input type="search" name="q" aria-label={tr("Search doctors")} placeholder={tr("Search doctors")} className="min-w-0 grow px-4 py-3 text-sm outline-none" />
          <button type="submit" aria-label={tr("Find a doctor")} className="px-4 py-3 hover:bg-white"><Search size={19} /></button>
        </form>
      </div>
      <div className="mx-auto grid max-w-[1480px] items-center gap-6 px-4 pt-6 pb-20 sm:px-8 lg:grid-cols-[.83fr_1.4fr] lg:gap-3 lg:pt-1 lg:pb-16">
        <div className="relative z-10 lg:ps-6">
          <p className="flex items-center gap-3 text-sm font-semibold text-cyan-200">
            <Globe2 size={19} /> {tr("International patient services")}
          </p>
          <h1 id="care-heading" className="mt-5 max-w-xl font-display text-4xl font-bold leading-[1.12] sm:text-5xl xl:text-6xl">{tr("Care in Jaipur, for patients worldwide.")}</h1>
          <p className="mt-5 max-w-md text-lg text-white/80">{tr("Select your country on the map to read this page in your language.")}</p>
          <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label={tr("Language")}>
            {(Object.keys(languages) as Locale[]).map(lang => (
              <button key={lang} type="button" lang={lang} aria-pressed={lang === locale} onClick={() => choose(lang)}
                className="rounded-full border border-white/30 px-3 py-2 text-sm transition hover:border-white aria-pressed:border-white aria-pressed:bg-white aria-pressed:text-navy-900">
                {languages[lang]}
              </button>
            ))}
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a href="#enquiry" className="rounded-full bg-lilac-200 px-6 py-3 font-semibold text-navy-900 transition hover:bg-white">{tr("Send an enquiry")}</a>
            <a href={"tel:" + SITE.helplineTel} className="inline-flex items-center gap-2 font-semibold hover:underline"><Phone size={17} /><bdi>{SITE.helplineDisplay}</bdi></a>
          </div>
        </div>
        <div>
          <div ref={map} dir="ltr" className="care-map relative isolate" role="group" aria-label={tr("Select a country")}>
            <svg viewBox={[box.x, box.y, box.w, box.h].join(" ")} aria-hidden="true" className="block w-full overflow-hidden">
              <defs>
                <radialGradient id="care-land" gradientUnits="userSpaceOnUse" cx="645" cy="197" r="183">
                  <stop stopColor="#a5eff8" stopOpacity=".86" />
                  <stop offset=".65" stopColor="#b8ceff" stopOpacity=".52" />
                  <stop offset="1" stopColor="#9784ff" stopOpacity=".08" />
                </radialGradient>
                <linearGradient id="flight" x1="0" x2="1"><stop stopColor="#8feeff" /><stop offset="1" stopColor="#ffe2a4" /></linearGradient>
              </defs>
              <g className="care-grid" stroke="#91d8ff" opacity=".15" strokeWidth=".3" strokeDasharray="1 3">
                {Array.from({ length: 11 }, (_, i) => <path key={i} d={"M" + (475 + i * 30) + " 90v227 M465 " + (100 + i * 30) + "h330"} />)}
              </g>
              <path className="care-land" d={LAND_DOTS} fill="none" stroke="url(#care-land)"
                strokeWidth=".82" strokeDasharray={"0 " + DOT_STEP} strokeLinecap="round" />
              {routes.map(({ name, d }, i) => {
                const lit = (focus || country) === name;
                const style = {
                  "--departure": (1.05 + i * 0.15) + "s",
                  "--route": 'path("' + d + '")',
                } as CSSProperties;
                return <g key={name} style={style}>
                  <path className="care-route" d={d} pathLength={1} stroke="url(#flight)"
                    strokeWidth={lit ? 1.35 : .75} strokeLinecap="round" fill="none" opacity={lit ? 1 : .82} />
                  <path className="care-arrow" d="M5 0 -4.5 -3.6 -2.4 0 -4.5 3.6Z" />
                </g>;
              })}
              {preview && <path d={"M" + preview.x + " " + preview.y + "L" + preview.label.join(" ")}
                stroke="#cdf2ff" strokeOpacity=".3" strokeWidth=".45" />}
              {routes.map(({ name, x, y }) => {
                const lit = (focus || country) === name;
                return <g key={name} className="care-origin">
                  <circle cx={x} cy={y} r="5" fill={lit ? "#ffe29a" : "#7de2ff"} fillOpacity=".3" />
                  <circle cx={x} cy={y} r="2.4" stroke="white" strokeWidth=".8" fill={lit ? "#ffbd54" : "#1bc7e8"} />
                </g>;
              })}
              {focus === "Jaipur" && <path d={"M" + jx + " " + jy + "l12 -23"} stroke="#ffe2a4" strokeOpacity=".3" strokeWidth=".45" />}
              <circle cx={jx} cy={jy} r="7" className="care-beacon" fill="none" stroke="#ffd27a" />
              <circle className="care-destination" cx={jx} cy={jy} r="5" fill="#ffcb71" stroke="#fff" strokeWidth="1.5" />
            </svg>
            {routes.map(p => (
              <button key={p.name} type="button" style={at(p.x, p.y)} {...pinEvents(p.name)}
                className="care-pin" data-country={p.name} aria-pressed={country === p.name}
                aria-label={tr(p.country) + " · " + languages[p.lang]}
                onClick={() => {
                  choose(p.lang, p.name);
                  window.dispatchEvent(new CustomEvent("enquiry:country", { detail: p.country }));
                }} />
            ))}
            <button type="button" className="care-hub" style={at(jx, jy)} {...pinEvents("Jaipur")}
              aria-label={tr("Jaipur") + " · " + tr("India")} aria-expanded={focus === "Jaipur"}
              onClick={() => setActive(current => current ?? { name: "Jaipur" })} />
            {preview && (
              <div key={preview.name} aria-hidden="true" className="care-label" style={at(preview.label[0], preview.label[1])}>
                <strong dir="auto">{tr(preview.name)}</strong>
                <span dir="auto" lang={preview.lang}>{languages[preview.lang]}</span>
              </div>
            )}
            {focus === "Jaipur" && (
              <div aria-hidden="true" className="care-label care-jaipur" style={at(jx + 12, jy - 23)}>
                {tr("Jaipur")} · {tr("India")}
              </div>
            )}
          </div>
          <p aria-live="polite" className="flex items-center justify-center gap-2 text-sm text-cyan-100">
            <Languages size={18} />{country ? tr(country) + " · " : ""}{languages[locale]}
          </p>
        </div>
      </div>
    </section>
  );
}
