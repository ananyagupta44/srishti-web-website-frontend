"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Phone, Search, X } from "lucide-react";
import FaqItem from "@/components/FaqItem";
import { SITE } from "@/lib/site";
import HospitalEmail from "@/components/HospitalEmail";
import type { Faq } from "@/lib/data";

export default function FaqList({ faqs }: { faqs: Faq[] }) {
  const [cat, setCat] = useState("ALL");
  const [q, setQ] = useState("");
  const cats = useMemo(() => [...new Set(faqs.map(f => f.category))], [faqs]);
  const term = q.trim().toLowerCase();
  const shown = faqs.filter(f => (cat === "ALL" || f.category === cat) && (!term || f.question.toLowerCase().includes(term) || f.answer.toLowerCase().includes(term)));
  const chip = (on: boolean) => `rounded-full border px-4 py-1.5 text-sm font-semibold transition-colors ${on ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/25 bg-white text-navy-700 hover:border-navy-700"}`;

  return (
    <section className="bg-lilac-50 py-14">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-center font-display text-5xl font-bold text-navy-700 md:text-6xl">Frequently asked questions</h1>

        <label className="relative mx-auto mt-8 block max-w-xl">
          <span className="sr-only">Search questions</span>
          <Search size={20} aria-hidden="true" className="absolute left-5 top-1/2 -translate-y-1/2 text-navy-700/60" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search questions"
            className="w-full rounded-full border border-navy-700/20 bg-white py-3 pl-12 pr-11 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-4 top-1/2 -translate-y-1/2 p-1 text-navy-700"><X size={16} aria-hidden="true" /></button>}
        </label>

        {cats.length > 1 && (
          <div role="group" aria-label="Filter by topic" className="mt-5 flex flex-wrap justify-center gap-2">
            <button onClick={() => setCat("ALL")} aria-pressed={cat === "ALL"} className={chip(cat === "ALL")}>All</button>
            {cats.map(c => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={chip(cat === c)}>{c}</button>)}
          </div>
        )}

        {shown.length === 0 ? (
          <p className="mt-10 rounded-2xl bg-white p-8 text-center text-ink/70 ring-1 ring-navy-700/10">
            {faqs.length ? "No questions match your search." : "No questions to show right now."}
          </p>
        ) : (
          <div className="mt-10 border-t border-navy-700/30" aria-live="polite">{shown.map(f => <FaqItem key={f.id} faq={f} />)}</div>
        )}

        <div className="mt-12 rounded-3xl bg-navy-900 p-8 text-center text-white">
          <p className="font-display text-3xl font-bold">Still have a question?</p>
          <div className="mt-4 flex flex-wrap justify-center gap-3">
            <a href={`tel:${SITE.helplineTel}`} className="inline-flex items-center gap-2 rounded-full bg-lilac-500 px-6 py-2.5 font-semibold text-navy-900 hover:bg-lilac-200"><Phone size={16} aria-hidden="true" /> {SITE.helplineDisplay}</a>
            <Link href="/international#enquiry" className="rounded-full border border-white/50 px-6 py-2.5 font-semibold hover:bg-white/10">Send an enquiry</Link>
            <HospitalEmail className="px-2 py-2.5 font-medium" />
          </div>
        </div>
      </div>
    </section>
  );
}
