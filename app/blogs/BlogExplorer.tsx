"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Search } from "lucide-react";
import { formatDate, type Blog } from "@/lib/content";

export default function BlogExplorer({ blogs }: { blogs: Blog[] }) {
  const [topic, setTopic] = useState("");
  const [query, setQuery] = useState("");
  const categories = Array.from(new Set(blogs.map(b => b.category).filter(Boolean)));
  const [lead, ...rest] = blogs.filter(b => (!topic || topic === b.category) &&
    [b.title, b.author, b.category, b.excerpt].join(" ").toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-900/20 py-4">
        <div className="flex flex-wrap gap-x-5 gap-y-1" role="group" aria-label="Filter by topic">
          {["", ...categories].map(c => (
            <button key={c} type="button" aria-pressed={topic === c} onClick={() => setTopic(c)}
              className="py-1 text-sm font-medium underline-offset-8 hover:text-[#994727] aria-pressed:text-[#994727] aria-pressed:underline">
              {c || "All articles"}
            </button>
          ))}
        </div>
        <label className="flex w-full items-center gap-2 rounded-full border border-navy-900/20 px-4 py-2 text-sm focus-within:ring-2 sm:w-56">
          <Search size={17} /><input type="search" className="min-w-0 flex-1 outline-none" aria-label="Search articles" placeholder="Search articles" value={query} onChange={e => setQuery(e.target.value)} />
        </label>
      </div>
      {lead ? (
        <Link href={"/blogs/" + lead.slug} className="group grid items-center gap-6 py-8 md:grid-cols-[1.15fr_1fr] lg:gap-12">
          <Cover blog={lead} featured />
          <div>
            <Byline blog={lead} />
            <h2 className="mt-4 font-display text-4xl leading-[1.08] font-medium tracking-tight transition-colors group-hover:text-[#994727] lg:text-5xl">{lead.title}</h2>
            <p className="mt-4 text-lg text-ink/75">{lead.excerpt}</p>
            <p className="mt-4 text-sm text-ink/70">{[lead.author, lead.date && formatDate(lead.date)].filter(Boolean).join(" · ")}</p>
            <span className="mt-6 inline-flex items-center gap-2 border-b border-current pb-1 font-medium text-[#994727]">Read article <ArrowUpRight size={18} /></span>
          </div>
        </Link>
      ) : (
        <div className="py-14 text-center" role="status">
          <p className="text-xl">No articles match your search.</p>
          <button onClick={() => { setTopic(""); setQuery(""); }} className="mt-3 underline">Clear filters</button>
        </div>
      )}
      {!!rest.length && <ArticleRow key={topic + ":" + query} blogs={rest} />}
    </>
  );
}

function ArticleRow({ blogs }: { blogs: Blog[] }) {
  const row = useRef<HTMLUListElement>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const [canGoForward, setCanGoForward] = useState(false);

  useEffect(() => {
    const list = row.current;
    if (!list) return;
    function update() {
      if (!list) return;
      setCanGoBack(list.scrollLeft > 1);
      setCanGoForward(list.scrollLeft + list.clientWidth < list.scrollWidth - 1);
    }
    const observer = new ResizeObserver(update);
    observer.observe(list);
    list.addEventListener("scroll", update);
    return () => {
      observer.disconnect();
      list.removeEventListener("scroll", update);
    };
  }, [blogs.length]);

  function scroll(direction: number) {
    const list = row.current;
    if (!list || list.children.length < 2) return;
    const step = list.children[1].getBoundingClientRect().left - list.children[0].getBoundingClientRect().left;
    list.scrollBy({ left: direction * step });
  }

  const control = "grid size-11 place-items-center rounded-full border border-current text-[#994727] transition-colors enabled:hover:bg-[#994727] enabled:hover:text-white disabled:opacity-30";
  return (
    <section aria-labelledby="more-articles" className="border-t border-navy-900/30 pt-6">
      <div className="mb-5 flex min-h-11 items-center gap-2">
        <h2 id="more-articles" className="me-auto font-display text-3xl font-medium">More to read</h2>
        {(canGoBack || canGoForward) && <>
          <button type="button" aria-label="Previous article" className={control} disabled={!canGoBack} onClick={() => scroll(-1)}><ArrowLeft size={19} /></button>
          <button type="button" aria-label="Next article" className={control} disabled={!canGoForward} onClick={() => scroll(1)}><ArrowRight size={19} /></button>
        </>}
      </div>
      <ul ref={row} className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-5 motion-safe:scroll-smooth">
        {blogs.map(blog => <li key={blog.slug} className="w-[91%] min-w-0 shrink-0 snap-start sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]">
          <Link href={"/blogs/" + blog.slug} className="group block wrap-anywhere focus-visible:outline-offset-[-2px]">
            <Cover blog={blog} />
            <div className="mt-4"><Byline blog={blog} /></div>
            <h3 className="mt-2 font-display text-2xl leading-tight font-medium group-hover:text-[#994727]">{blog.title}</h3>
            <p className="mt-2 text-ink/75">{blog.excerpt}</p>
          </Link>
        </li>)}
      </ul>
    </section>
  );
}

function Cover({ blog, featured = false }: { blog: Blog; featured?: boolean }) {
  return <div className="relative aspect-[16/10] overflow-hidden rounded-xl bg-lilac-100">
    <Image src={blog.image} alt="" fill loading={featured ? "eager" : "lazy"} unoptimized={blog.image.startsWith("https://")}
      sizes={featured ? "(min-width: 768px) 580px, 100vw" : "(min-width: 640px) 370px, 100vw"}
      className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
  </div>;
}

function Byline({ blog }: { blog: Blog }) {
  return <p className="text-sm font-medium tracking-wide text-[#994727]">{blog.category && blog.category + " · "}{blog.readMins} min read</p>;
}
