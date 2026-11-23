import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import type { ServiceItem } from "@/lib/data";

export default function PackagesTeaser({ packages }: { packages: ServiceItem[] }) {
  const list = packages.slice(0, 3);
  if (!list.length) return null;
  return (
    <section className="bg-lilac-50 py-20">
      <div className="mx-auto max-w-7xl px-4">
        <Reveal>
          <h2 className="font-display text-5xl font-bold text-navy-700 md:text-6xl">Health check-up packages</h2>
          <p className="mt-2 max-w-xl text-ink/70">Tests and consultations bundled at one price.</p>
        </Reveal>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {list.map((p, i) => {
            const dark = i === 1;
            return (
              <li key={p.id}>
                <Reveal delay={i * 100} className="h-full">
                  <Link href={`/services/${p.id}`} className={`flex h-full flex-col rounded-3xl p-7 transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.3)] ${dark ? "bg-navy-700 text-white" : "bg-white text-ink ring-2 ring-navy-700"}`}>
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        {p.audience && <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${dark ? "bg-lilac-500 text-navy-900" : "bg-lilac-200 text-navy-700"}`}>{p.audience}</span>}
                        <h3 className={`mt-3 font-display text-3xl font-bold leading-tight ${dark ? "text-white" : "text-navy-700"}`}>{p.name}</h3>
                      </div>
                      {p.price != null && (
                        <div className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full text-center ${dark ? "bg-lilac-500 text-navy-900" : "bg-navy-700 text-white"}`}>
                          <span className="font-display text-2xl font-bold leading-none">₹{p.price.toLocaleString("en-IN")}</span>
                          <span className="mt-1 text-[11px] font-semibold uppercase tracking-widest">Only</span>
                        </div>
                      )}
                    </div>
                    <p className={`mt-4 flex-1 text-sm ${dark ? "text-white/85" : "text-ink/70"}`}>
                      {p.includes ? `${p.includes.length} inclusions, with tests and consultations.` : p.description}
                    </p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-semibold">View package <ArrowRight size={16} aria-hidden="true" /></span>
                  </Link>
                </Reveal>
              </li>
            );
          })}
        </ul>
        <div className="mt-10 text-center">
          <Link href="/services?type=PACKAGE" className="inline-block rounded-full border-2 border-navy-700 px-9 py-2.5 font-semibold text-navy-700 transition-colors hover:bg-navy-700 hover:text-white">View all packages</Link>
        </div>
      </div>
    </section>
  );
}