import Link from "next/link";

export interface Crumb { label: string; href?: string }

export default function PageBanner({ title, subtitle, crumbs, children }: {
  title: string; subtitle?: string; crumbs: Crumb[]; children?: React.ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-navy-900 text-white">
      <div className="animate-spin-slow absolute -right-32 -top-40 h-[440px] w-[440px] rounded-full border-[34px] border-lilac-500/20 border-t-lilac-500/60" />
      <div className="relative mx-auto max-w-7xl px-4 py-14 md:py-20">
        <nav aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-white/70">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {c.href ? <Link href={c.href} className="hover:text-white hover:underline">{c.label}</Link>
                        : <span aria-current="page" className="text-white">{c.label}</span>}
                {i < crumbs.length - 1 && <span aria-hidden="true">/</span>}
              </li>
            ))}
          </ol>
        </nav>
        <h1 className="mt-5 font-display text-6xl font-bold leading-none md:text-8xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-lg text-white/80">{subtitle}</p>}
        {children && <div className="mt-8">{children}</div>}
      </div>
    </section>
  );
}