import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { blogIndex } from "@/lib/content";
import BlogExplorer from "./BlogExplorer";

export const metadata: Metadata = { title: "Blog | Srishti Hospital", description: "Health advice and news from the Srishti Hospital team." };

export default async function BlogsPage() {
  const { blogs, sample } = await blogIndex();
  return (
    <div className="bg-[#fffdf8] pb-20 text-navy-900">
      <div className="mx-auto max-w-[1220px] px-5 sm:px-10">
        <header className="flex flex-wrap items-end justify-between gap-5 border-b-2 border-navy-900 pt-10 pb-6">
          <div>
            {sample && <p className="mb-2 text-sm font-medium text-[#995223]">Preview · Sample articles</p>}
            <h1 className="font-display text-5xl font-medium tracking-tight sm:text-7xl">The Srishti <em className="font-serif font-normal text-[#994727]">blog</em></h1>
          </div>
          <p className="max-w-xs text-lg leading-snug text-navy-900/80">Health guides, practical tips and news from our hospital team.</p>
        </header>
        {blogs.length ? <BlogExplorer blogs={blogs} /> : (
          <section className="mt-10 grid items-center gap-8 sm:grid-cols-2">
            <Image src="/about/reception.jpg" alt="Reception at Srishti Hospital" width={640} height={400} className="aspect-[16/10] w-full rounded-xl object-cover" />
            <div>
              <h2 className="font-display text-4xl">Our first articles are coming soon.</h2>
              <p className="mt-4">Have a question about your visit?</p>
              <Link href="/contact" className="mt-4 inline-block font-medium underline underline-offset-4">Contact our team</Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
