import type { Metadata } from "next";
import { getBlogs } from "@/lib/content";
import BlogCard from "@/components/BlogCard";
import BlogExplorer from "./BlogExplorer";

export const metadata: Metadata = { title: "Blog | Srishti Hospital", description: "Health advice and news from the Srishti Hospital team." };

export default async function BlogsPage() {
  const blogs = await getBlogs();
  const [lead, ...rest] = blogs;
  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 py-16 text-white md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-lilac-500/25 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4">
          <h1 className="font-display text-5xl font-bold leading-none md:text-7xl">The Srishti blog</h1>
          <p className="mt-4 max-w-md text-xl text-white/80">Health advice from our team.</p>
        </div>
      </section>
      <section className="bg-lilac-50 py-16">
        <div className="mx-auto max-w-7xl px-4">
          {!lead && <p>No articles are available right now.</p>}
          {lead && <BlogCard blog={lead} variant="feature" />}
          <div className="mt-14"><BlogExplorer blogs={rest} /></div>
        </div>
      </section>
    </>
  );
}
