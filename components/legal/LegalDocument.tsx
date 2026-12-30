import Link from "next/link";
import type { ReactNode } from "react";

const body = "text-[15px] leading-relaxed text-ink/85";

export function LegalDocumentShell({
  title,
  intro,
  effectiveDate,
  sibling,
  children,
}: {
  title: string;
  intro: string;
  effectiveDate: string;
  sibling?: { href: string; label: string };
  children: ReactNode;
}) {
  return (
    <article className="bg-lilac-50 py-14 pb-20">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-center font-display text-5xl font-bold text-navy-700 md:text-6xl">{title}</h1>
        <p className={`mx-auto mt-5 max-w-2xl text-center ${body}`}>{intro}</p>
        <p className="mt-3 text-center text-sm text-ink/60">Effective date: {effectiveDate}</p>

        <div className="mt-10 rounded-3xl bg-white p-8 ring-1 ring-navy-700/10 md:p-10">
          {children}
        </div>

        {sibling ? (
          <p className={`mt-8 text-center ${body}`}>
            See also{" "}
            <Link href={sibling.href} className="font-semibold text-navy-700 underline-offset-2 hover:text-lilac-600 hover:underline">
              {sibling.label}
            </Link>
            .
          </p>
        ) : null}
      </div>
    </article>
  );
}

export function LegalSection({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="mt-10 scroll-mt-24 first:mt-0">
      <h2 className="font-display text-2xl font-semibold text-navy-700">{title}</h2>
      <div className={`mt-3 space-y-4 ${body}`}>{children}</div>
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export function LegalSubheading({ children }: { children: ReactNode }) {
  return <p className="font-semibold text-navy-700">{children}</p>;
}