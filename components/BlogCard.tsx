import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Clock } from "@/components/icons";
import { formatDate, type Blog } from "@/lib/content";

type Variant = "feature" | "row" | "grid";

// One article card in three shapes: a big featured card, a compact row, and a normal grid card.
export default function BlogCard({ blog, variant = "grid", className = "" }: { blog: Blog; variant?: Variant; className?: string }) {
  const href = `/blogs/${blog.slug}`;
  const chip = <span className="inline-block rounded-full bg-lilac-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-900">{blog.category}</span>;
  const meta = <span className="flex items-center gap-3 text-sm"><span>{formatDate(blog.date)}</span><span className="flex items-center gap-1"><Clock size={14} aria-hidden="true" />{blog.readMins} min read</span></span>;
  const arrow = <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-navy-900 transition duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:bg-lilac-500"><ArrowUpRight size={20} aria-hidden="true" /></span>;

  if (variant === "feature") {
    return (
      <Link href={href} className={`group relative block min-h-[420px] overflow-hidden rounded-3xl bg-navy-900 text-white shadow-[0_20px_50px_rgba(13,69,128,0.25)] ${className}`}>
        <Image unoptimized={blog.image.startsWith("https://")} src={blog.image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/50 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-7 md:p-9">
          <span className="block">
            {chip}
            <span className="mt-4 block max-w-xl font-display text-3xl font-bold leading-tight md:text-5xl">{blog.title}</span>
            <span className="mt-3 block max-w-lg text-white/80">{blog.excerpt}</span>
            <span className="mt-4 block text-white/70">{meta}</span>
          </span>
          {arrow}
        </span>
      </Link>
    );
  }

  if (variant === "row") {
    return (
      <Link href={href} className={`group flex gap-4 overflow-hidden rounded-3xl bg-white p-3 ring-1 ring-navy-700/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(13,69,128,0.2)] ${className}`}>
        <span className="relative block aspect-square w-32 shrink-0 overflow-hidden rounded-2xl sm:w-40">
          <Image unoptimized={blog.image.startsWith("https://")} src={blog.image} alt="" fill sizes="160px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
        </span>
        <span className="flex min-w-0 flex-col justify-center py-1 pr-2">
          <span className="text-xs font-bold uppercase tracking-wider text-lilac-600">{blog.category}</span>
          <span className="mt-1 font-display text-xl font-bold leading-tight text-navy-700 md:text-2xl">{blog.title}</span>
          <span className="mt-2 text-ink/60">{meta}</span>
        </span>
      </Link>
    );
  }

  return (
    <Link href={href} className={`group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-navy-700/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(13,69,128,0.2)] ${className}`}>
      <span className="relative block aspect-[16/10] overflow-hidden">
        <Image unoptimized={blog.image.startsWith("https://")} src={blog.image} alt="" fill sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
        <span className="absolute left-4 top-4">{chip}</span>
      </span>
      <span className="flex flex-1 flex-col p-6">
        <span className="font-display text-2xl font-bold leading-tight text-navy-700">{blog.title}</span>
        <span className="mt-2 text-ink/75">{blog.excerpt}</span>
        <span className="mt-auto flex items-center justify-between pt-5 text-ink/60">{meta}<span className="font-semibold text-navy-700 group-hover:underline">Read</span></span>
      </span>
    </Link>
  );
}
