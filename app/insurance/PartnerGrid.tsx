"use client";
import { useState } from "react";
import Image from "next/image";
import { Search } from "@/components/icons";
import type { InsurancePartner } from "@/lib/insurance";

export default function PartnerGrid({ partners }: { partners: InsurancePartner[] }) {
  const [q, setQ] = useState("");
  const term = q.trim().toLowerCase();
  const shown = term ? partners.filter(p => p.name.toLowerCase().includes(term)) : partners;

  return (
    <div>
      <label className="relative block max-w-md">
        <span className="sr-only">Search your insurer</span>
        <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-700/60"><Search size={20} aria-hidden="true" /></span>
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Search your insurer"
          className="w-full rounded-full border border-navy-700/20 bg-white py-3 pl-12 pr-5 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200" />
      </label>
      <p className="mt-3 text-sm text-ink/65" aria-live="polite">{shown.length} of {partners.length} partners</p>

      {shown.length === 0 ? (
        <p className="mt-8 rounded-2xl bg-white p-8 text-lg text-ink/75 ring-1 ring-navy-700/10">We could not find that insurer in the list. Call us and we will check for you.</p>
      ) : (
        <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {shown.map(p => (
            <li key={p.slug} className="group">
              <div className="relative h-24 overflow-hidden rounded-2xl bg-white shadow-[0_6px_20px_rgba(13,69,128,0.1)] ring-1 ring-navy-700/10 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_16px_34px_rgba(13,69,128,0.25)]">
                <Image src={p.logo} alt={`${p.name} logo`} fill sizes="(min-width: 1024px) 220px, 45vw" className="object-contain p-2" />
              </div>
              <p className="mt-2 text-center text-sm font-medium text-navy-700">{p.name}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
