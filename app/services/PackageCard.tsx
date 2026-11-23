"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import type { ServiceItem } from "@/lib/data";

const SHOWN = 6;

export default function PackageCard({ pkg, dark }: { pkg: ServiceItem; dark: boolean }) {
  const [open, setOpen] = useState(false);
  const listId = useId();
  const items = pkg.includes ?? [];
  const visible = open ? items : items.slice(0, SHOWN);

  return (
    <article className={`flex h-full flex-col rounded-3xl p-7 transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.3)] ${dark ? "bg-navy-700 text-white" : "bg-white text-ink ring-2 ring-navy-700"}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          {pkg.audience && (
            <p className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${dark ? "bg-lilac-500 text-navy-900" : "bg-lilac-200 text-navy-700"}`}>{pkg.audience}</p>
          )}
          <h3 className={`mt-3 font-display text-3xl font-bold leading-tight ${dark ? "text-white" : "text-navy-700"}`}>
            <Link href={`/services/${pkg.id}`} className="hover:underline">{pkg.name}</Link>
          </h3>
        </div>
        {pkg.price != null && (
          <div className={`flex h-24 w-24 shrink-0 flex-col items-center justify-center rounded-full text-center ${dark ? "bg-lilac-500 text-navy-900" : "bg-navy-700 text-white"}`}>
            <span className="font-display text-2xl font-bold leading-none">₹{pkg.price.toLocaleString("en-IN")}</span>
            <span className="mt-1 text-[11px] font-semibold uppercase tracking-widest">Only</span>
          </div>
        )}
      </div>

      {pkg.description && <p className={`mt-4 text-sm ${dark ? "text-white/80" : "text-ink/70"}`}>{pkg.description}</p>}

      <ul id={listId} className="mt-5 space-y-2 text-sm">
        {visible.map(it => (
          <li key={it} className="flex items-start gap-2.5">
            <span className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${dark ? "bg-lilac-500 text-navy-900" : "bg-navy-700 text-white"}`}>
              <Check size={10} strokeWidth={3.5} aria-hidden="true" />
            </span>
            <span className={dark ? "text-white/90" : "text-ink/85"}>{it}</span>
          </li>
        ))}
      </ul>

      {items.length > SHOWN && (
        <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-controls={listId}
          className={`mt-4 inline-flex items-center gap-1.5 self-start text-sm font-semibold underline-offset-4 hover:underline ${dark ? "text-lilac-200" : "text-navy-700"}`}>
          {open ? "Show fewer" : `Show all ${items.length} inclusions`}
          <ChevronDown size={16} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
      )}

      <div className="mt-auto flex flex-wrap gap-3 pt-6">
        <Link href={`/appointments/new?service=${pkg.id}`}
          className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-colors ${dark ? "bg-lilac-500 text-navy-900 hover:bg-lilac-200" : "bg-navy-700 text-white hover:bg-navy-900"}`}>
          Book package
        </Link>
        <Link href={`/services/${pkg.id}`}
          className={`rounded-full border-2 px-6 py-2 text-sm font-semibold transition-colors ${dark ? "border-white/50 hover:bg-white/10" : "border-navy-700 text-navy-700 hover:bg-navy-700 hover:text-white"}`}>
          Details
        </Link>
      </div>
    </article>
  );
}