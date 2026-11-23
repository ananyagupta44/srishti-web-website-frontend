"use client";
import { useId, useState } from "react";
import { ChevronDown } from "lucide-react";

export type Section = { id: string; title: string; content: React.ReactNode };

export default function DoctorAccordion({ sections }: { sections: Section[] }) {
  const [open, setOpen] = useState<string | null>(sections[0]?.id ?? null);
  const uid = useId();

  return (
    <div className="space-y-4">
      {sections.map(s => {
        const isOpen = open === s.id;
        return (
          <section key={s.id} className="rounded-2xl bg-white ring-1 ring-navy-700/10">
            <h2>
              <button onClick={() => setOpen(isOpen ? null : s.id)} aria-expanded={isOpen} aria-controls={`${uid}-${s.id}`}
                className="flex w-full items-center justify-between gap-4 rounded-2xl px-6 py-6 text-left font-display text-3xl font-bold text-navy-700 hover:bg-lilac-50 md:px-8">
                {s.title}
                <ChevronDown size={22} strokeWidth={2.5} aria-hidden="true" className={`shrink-0 transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`} />
              </button>
            </h2>
            <div id={`${uid}-${s.id}`} inert={!isOpen}
              className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
              <div className="overflow-hidden"><div className="px-6 pb-8 md:px-8">{s.content}</div></div>
            </div>
          </section>
        );
      })}
    </div>
  );
}