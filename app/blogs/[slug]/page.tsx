import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Clock } from "@/components/icons";
import BlogCard from "@/components/BlogCard";
import { formatDate, getBlog, blogIndex } from "@/lib/content";

// Slugs are created by staff at runtime.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const blog = await getBlog((await params).slug);
  return blog ? { title: `${blog.title} | Srishti Hospital`, description: blog.excerpt } : { title: "Article | Srishti Hospital" };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const blog = await getBlog(slug);
  if (!blog) notFound();
  const { blogs, sample } = await blogIndex();
  const related = blogs.filter(b => b.slug !== blog.slug).slice(0, 3);

  return (
    <>
      <article>
        <header className="relative isolate overflow-hidden bg-navy-900 text-white">
          <Image unoptimized={blog.image.startsWith("https://")} src={blog.image} alt="" fill loading="eager" sizes="100vw" className="-z-10 object-cover opacity-40" />
          <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-900 via-navy-900/70 to-navy-900/40" />
          <div className="mx-auto max-w-3xl px-4 pb-14 pt-24 md:pt-32">
            <Link href="/blogs" className="text-sm font-semibold text-lilac-200 underline-offset-4 hover:underline">&larr; All articles</Link>
            {sample && <p className="mt-4 text-amber-100">Preview · Sample article</p>}
            <p className="mt-6"><span className="rounded-full bg-lilac-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-900">{blog.category}</span></p>
            <h1 className="mt-4 font-display text-4xl font-bold leading-tight md:text-6xl">{blog.title}</h1>
            <p className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-1 text-white/75">
              <span>{blog.author}</span><span>{formatDate(blog.date)}</span>
              <span className="flex items-center gap-1"><Clock size={15} aria-hidden="true" />{blog.readMins} min read</span>
            </p>
          </div>
        </header>

        <div className="mx-auto max-w-3xl px-4 py-14">
          <p className="font-display text-2xl leading-snug text-navy-700 md:text-3xl">{blog.excerpt}</p>
          <div className="mt-8 space-y-6 text-lg leading-relaxed text-ink/85">
            {blog.body.map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          <p className="mt-10 rounded-2xl bg-lilac-50 p-5 text-sm text-ink/70 ring-1 ring-lilac-200">This article is general information, not medical advice. If you are worried about your health, speak to a doctor.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/appointments/new" className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-7 py-3 font-semibold text-white hover:bg-navy-900">Book an appointment <ArrowRight size={18} aria-hidden="true" /></Link>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section className="bg-lilac-50 py-16">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="font-display text-4xl font-bold text-navy-700">Keep reading</h2>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map(b => <li key={b.slug} className="flex"><BlogCard blog={b} className="w-full" /></li>)}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
