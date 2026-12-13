import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import BlogCard from "@/components/BlogCard";
import { getBlogs } from "@/lib/content";

export default async function BlogsSection() {
  const blogs = await getBlogs();
  if (!blogs.length) return null;
  const [lead, ...rest] = blogs;
  return (
    <section aria-labelledby="blogs-title" className="bg-lilac-50 py-20 md:py-24">
      <div className="mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="blogs-title" className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">From our blog</h2>
          <Link href="/blogs" className="inline-flex items-center gap-2 font-semibold text-navy-700 underline-offset-4 hover:underline">All articles <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>
        <div className="mt-10 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
          <BlogCard blog={lead} variant="feature" className="lg:row-span-3 lg:min-h-[560px]" />
          {rest.slice(0, 3).map(b => <BlogCard key={b.slug} blog={b} variant="row" />)}
        </div>
      </div>
    </section>
  );
}
