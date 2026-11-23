"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { FlaskConical, HeartPulse, House, Search, X } from "lucide-react";
import PackageCard from "./PackageCard";
import type { ServiceItem } from "@/lib/data";

type Filter = "ALL" | "PACKAGE" | "TEST" | "TREATMENT";
const LABEL: Record<Filter, string> = { ALL: "All", PACKAGE: "Packages", TEST: "Tests", TREATMENT: "Treatments" };
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export default function ServiceIndex({ services, initial }: {
  services: ServiceItem[]; initial: { type?: string; q?: string; collection?: string };
}) {
  // Only offer filters that have something in them
  const options = useMemo<Filter[]>(
    () => ["ALL", ...(["PACKAGE", "TEST", "TREATMENT"] as const).filter(t => services.some(s => s.type === t))],
    [services],
  );
  const [type, setType] = useState<Filter>(
    initial.collection === "home" ? "TEST" : options.includes(initial.type as Filter) ? (initial.type as Filter) : "ALL",
  );
  const [home, setHome] = useState(initial.collection === "home");
  const [q, setQ] = useState(initial.q ?? "");
  const [active, setActive] = useState("");
  const term = q.trim().toLowerCase();

  // Search covers names, descriptions and what a package includes (so "ECG" finds the packages with an ECG)
  const matches = useMemo(
    () => services.filter(s => !term || [s.name, s.description, ...(s.includes ?? [])].some(v => v?.toLowerCase().includes(term))),
    [services, term],
  );
  const packages = (type === "ALL" || type === "PACKAGE") && !home ? matches.filter(s => s.type === "PACKAGE") : [];
  const items = useMemo(
    () => matches
      .filter(s => s.type !== "PACKAGE" && (type === "ALL" || s.type === type) && (!home || s.type === "TEST"))
      .sort((a, b) => a.name.localeCompare(b.name)),
    [matches, type, home],
  );
  const count = packages.length + items.length;

  // Group the individual services by first letter and number the rows continuously
  const groups = useMemo(() => {
    const m = new Map<string, ServiceItem[]>();
    for (const s of items) {
      const c = s.name.trim()[0]?.toUpperCase() ?? "#";
      const k = /[A-Z]/.test(c) ? c : "#";
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(s);
    }
    let n = 0;
    return [...m.entries()].map(([letter, list]) => ({ letter, items: list.map(s => ({ s, n: ++n })) }));
  }, [items]);
  const present = useMemo(() => new Set(groups.map(g => g.letter)), [groups]);

  useEffect(() => {
    const els = groups.map(g => document.getElementById(`az-${g.letter}`)).filter((e): e is HTMLElement => !!e);
    if (!els.length) return;
    const io = new IntersectionObserver(entries => {
      const top = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setActive(top.target.id.slice(3));
    }, { rootMargin: "-140px 0px -60% 0px" });
    els.forEach(e => io.observe(e));
    setActive(groups[0].letter);
    return () => io.disconnect();
  }, [groups]);

  function pick(t: Filter) { setType(t); if (t !== "TEST") setHome(false); }
  function toggleHome() { const next = !home; setHome(next); if (next) setType("TEST"); }
  const idx = Math.max(0, options.indexOf(type));

  return (
    <>
      <header className="border-b-8 border-navy-700 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-6 px-4 pb-10 pt-14">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-lilac-600">Srishti Hospital catalogue</p>
            <h1 className="mt-3 font-display text-6xl font-bold leading-[0.9] text-navy-700 md:text-8xl">Packages, tests<br />&amp; treatments.</h1>
          </div>
          <p aria-live="polite" className="flex items-end gap-3">
            <span key={count} className="animate-rise font-display text-[8rem] font-bold leading-[0.8] text-transparent [-webkit-text-stroke:2px_var(--color-navy-700)] md:text-[10rem]">{count}</span>
            <span className="pb-2 font-display text-3xl font-bold text-navy-700">{count === 1 ? "service" : "services"}</span>
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 pb-24">
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-5 py-8">
          {options.length > 2 && (
            <div role="group" aria-label="Filter by type" className="relative grid rounded-full bg-lilac-50 p-1 ring-1 ring-navy-700/10"
              style={{ gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))` }}>
              <span aria-hidden="true" className="absolute inset-y-1 left-1 rounded-full bg-navy-700 shadow transition-transform duration-300"
                style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${idx * 100}%)` }} />
              {options.map(o => (
                <button key={o} onClick={() => pick(o)} aria-pressed={type === o}
                  className={`relative z-10 rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${type === o ? "text-white" : "text-navy-700 hover:text-lilac-600"}`}>
                  {LABEL[o]}
                </button>
              ))}
            </div>
          )}

          {options.includes("TEST") && (
            <button onClick={toggleHome} aria-pressed={home}
              className={`inline-flex items-center gap-2 rounded-full border-2 px-5 py-2 text-sm font-semibold transition ${home ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/30 text-navy-700 hover:border-navy-700"}`}>
              <House size={16} aria-hidden="true" /> Home collection
            </button>
          )}

          <label className="relative block min-w-[240px] flex-1">
            <span className="sr-only">Search packages, tests and treatments</span>
            <Search size={22} aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-navy-700/60" />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search a package, test or treatment"
              className="w-full border-b-2 border-navy-700/30 bg-transparent py-3 pl-9 pr-9 text-lg outline-none transition-colors focus:border-lilac-600" />
            {q && (
              <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 rounded p-1 text-navy-700">
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </label>
        </div>
        {home && <p className="mb-2 text-ink/70">Showing tests that can be collected at home. You will enter your address when you book.</p>}

        {count === 0 ? (
          <div className="mt-6 rounded-3xl bg-lilac-50 p-12 text-center">
            <p className="font-display text-4xl font-bold text-navy-700">{services.length ? "Nothing matches that search" : "No services to show right now"}</p>
            <p className="mt-2 text-ink/70">{services.length ? "Try a shorter word, or clear the filters." : "Please try again in a few minutes, or call us to book."}</p>
            {services.length > 0 && (
              <button onClick={() => { setQ(""); setType("ALL"); setHome(false); }} className="mt-5 rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900">Clear filters</button>
            )}
          </div>
        ) : (
          <>
            {packages.length > 0 && (
              <section id="packages" className="scroll-mt-36 pb-10 pt-2">
                <h2 className="font-display text-5xl font-bold text-navy-700">Health check-up packages</h2>
                <p className="mt-2 max-w-2xl text-ink/70">Tests and consultations bundled at one price. Prefer to choose your own? See the individual tests below.</p>
                <ul className="mt-8 grid items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {packages.map((p, i) => <li key={p.id}><PackageCard pkg={p} dark={i % 2 === 1} /></li>)}
                </ul>
              </section>
            )}

            {items.length > 0 && (
              <div className="pt-6">
                <h2 className="font-display text-5xl font-bold text-navy-700">Individual {type === "TREATMENT" ? "treatments" : type === "TEST" ? "tests" : "tests & treatments"}</h2>
                <p className="mt-2 text-ink/70">Book just what you need.</p>

                <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_40px]">
                  <div>
                    {groups.map(g => (
                      <section key={g.letter} id={`az-${g.letter}`} className="grid scroll-mt-36 gap-2 py-6 md:grid-cols-[130px_minmax(0,1fr)]">
                        <h3 className="font-display text-6xl font-bold leading-none text-lilac-500 md:sticky md:top-36 md:h-fit md:self-start md:text-9xl">{g.letter}</h3>
                        <ul className="border-t-2 border-navy-700">
                          {g.items.map(({ s, n }) => (
                            <li key={s.id} className="group relative isolate overflow-hidden border-b border-navy-700/15">
                              <span aria-hidden="true" className="absolute inset-0 -z-10 origin-left scale-x-0 bg-lilac-200 transition-transform duration-500 group-focus-within:scale-x-100 group-hover:scale-x-100" />
                              <div className="flex items-center gap-4 px-2 py-5 sm:gap-6 sm:px-4">
                                <span aria-hidden="true" className="w-8 shrink-0 font-display text-xl text-ink/40">{String(n).padStart(2, "0")}</span>
                                <div className="min-w-0 flex-1">
                                  <h4 className="font-display text-3xl font-bold leading-tight text-navy-700 transition-transform duration-300 group-hover:translate-x-2 sm:text-4xl">
                                    <Link href={`/services/${s.id}`} className="after:absolute after:inset-0">{s.name}</Link>
                                  </h4>
                                  {s.description && <p className="mt-1 line-clamp-1 text-sm text-ink/70">{s.description}</p>}
                                </div>
                                {s.price != null && <span className="hidden shrink-0 font-semibold text-navy-700 md:block">₹{s.price.toLocaleString("en-IN")}</span>}
                                <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-navy-700/25 bg-white px-3 py-1 text-xs font-semibold text-navy-700 sm:inline-flex">
                                  {s.type === "TEST" ? <FlaskConical size={14} aria-hidden="true" /> : <HeartPulse size={14} aria-hidden="true" />}
                                  {s.type === "TEST" ? "Test" : "Treatment"}
                                </span>
                                <Link href={`/appointments/new?service=${s.id}`} aria-label={`Book ${s.name}`}
                                  className="relative z-10 shrink-0 rounded-full bg-navy-700 px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-navy-900">
                                  Book
                                </Link>
                              </div>
                            </li>
                          ))}
                        </ul>
                      </section>
                    ))}
                  </div>

                  <nav aria-label="Jump to letter" className="hidden lg:block">
                    <ul className="sticky top-36 flex flex-col items-center">
                      {LETTERS.map(L => {
                        const has = present.has(L);
                        return (
                          <li key={L}>
                            <button disabled={!has} aria-label={`Jump to ${L}`} aria-current={active === L ? "true" : undefined}
                              onClick={() => document.getElementById(`az-${L}`)?.scrollIntoView({ behavior: "smooth", block: "start" })}
                              className={`h-6 w-8 rounded text-xs font-semibold transition-colors ${active === L ? "bg-navy-700 text-white" : has ? "text-navy-700 hover:bg-lilac-200" : "cursor-default text-ink/25"}`}>
                              {L}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}