import { Plus } from "lucide-react";
import type { Faq } from "@/lib/data";

export default function FaqItem({ faq, n }: { faq: Faq; n?: number }) {
  return (
    <details className="group border-b border-navy-700/20">
      <summary className="flex cursor-pointer list-none items-baseline gap-5 py-6 [&::-webkit-details-marker]:hidden">
        {n != null && <span aria-hidden="true" className="w-8 shrink-0 font-display text-xl italic text-lilac-600">{String(n).padStart(2, "0")}</span>}
        <span className="flex-1 font-display text-2xl leading-snug text-navy-700 transition-colors group-hover:text-lilac-600 md:text-3xl">{faq.question}</span>
        <Plus size={22} strokeWidth={1.25} aria-hidden="true" className="shrink-0 self-center text-navy-700 transition-transform duration-300 group-open:rotate-45" />
      </summary>
      <p className={`whitespace-pre-line pb-7 pr-12 text-ink/75 ${n != null ? "pl-[3.25rem]" : ""}`}>{faq.answer}</p>
    </details>
  );
}