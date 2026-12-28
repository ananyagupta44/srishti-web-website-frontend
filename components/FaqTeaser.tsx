import Link from "next/link";
import FaqItem from "@/components/FaqItem";
import Reveal from "@/components/Reveal";
import type { Faq } from "@/lib/data";

const isGynae = (faq: Faq) => /\bgyn(?:ae|e)(?:cology)?\b/i.test(faq.category);

export default function FaqTeaser({ faqs }: { faqs: Faq[] }) {
  const list = [...faqs]
    .sort((a, b) => Number(isGynae(b)) - Number(isGynae(a)))
    .slice(0, 5);
  if (!list.length) return null;
  return (
    <section className="bg-lilac-50 py-28">
      <div className="mx-auto grid max-w-7xl gap-16 px-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Reveal className="relative lg:sticky lg:top-36 lg:h-fit">
          <span aria-hidden="true" className="pointer-events-none absolute -left-4 -top-16 select-none font-display text-[16rem] italic leading-none text-transparent [-webkit-text-stroke:1px_var(--color-lilac-500)]">?</span>
          <div className="relative">
            <p className="text-xs uppercase tracking-[0.25em] text-lilac-600">Common questions</p>
            <h2 className="mt-5 font-display text-5xl leading-[1.05] text-navy-700 md:text-7xl">Questions, <em className="text-lilac-600">answered</em>.</h2>
            <Link href="/faq" className="mt-6 inline-block text-navy-700 underline underline-offset-4 hover:text-lilac-600">See all questions</Link>
          </div>
        </Reveal>
        <div className="border-t border-navy-700/30">{list.map((f, i) => <FaqItem key={f.id} faq={f} n={i + 1} />)}</div>
      </div>
    </section>
  );
}
