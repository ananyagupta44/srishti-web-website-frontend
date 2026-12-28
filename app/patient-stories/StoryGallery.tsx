"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight, Play, Quote } from "lucide-react";
import type { Story } from "@/lib/content";
import { VideoDialog } from "@/components/StoryCard";

export default function StoryGallery({ stories }: { stories: Story[] }) {
  const [selected, setSelected] = useState(0);
  const [playing, setPlaying] = useState(false);
  const viewer = useRef<HTMLDivElement>(null);
  const index = selected < stories.length ? selected : 0;
  const story = stories[index];
  const count = stories.length;
  const control = "grid size-11 place-items-center rounded-full border border-white/40 transition-colors hover:bg-white/20";

  return (
    <section aria-label="Patient experiences" aria-roledescription="carousel">
      <div ref={viewer} className="grid scroll-mt-24 overflow-hidden rounded-[2rem] bg-[#05263b] shadow-2xl shadow-black/20 md:scroll-mt-36 md:grid-cols-[1.05fr_1fr]">
        <div className="relative grid aspect-[16/10] place-items-center overflow-hidden md:aspect-auto md:min-h-96">
          <Image key={story.id} src={story.poster} alt="" fill loading="eager" sizes="(min-width: 768px) 580px, 100vw"
            unoptimized={story.poster.startsWith("https://")} className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
          {story.videoUrl && <button type="button" onClick={() => setPlaying(true)} aria-label={"Play " + story.name + "’s story"}
            className="relative inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-medium text-navy-900 shadow-lg transition-transform motion-safe:hover:scale-105">
            <Play size={20} fill="currentColor" /> Watch story {story.duration && <span className="text-sm">· {story.duration}</span>}
          </button>}
          {story.department && <p className="absolute right-6 bottom-5 left-6 text-sm font-medium tracking-[.14em] uppercase">{story.department}</p>}
        </div>
        <div className="flex flex-col justify-center gap-7 p-6 sm:p-10 lg:p-12">
          <div aria-live="polite" aria-atomic="true">
            <figure key={story.id} className="animate-rise">
              {story.quote && <>
                <Quote size={36} className="mb-4 rotate-180 fill-[#9ee5d9] text-[#9ee5d9]" aria-hidden />
                <blockquote className="font-display text-3xl leading-tight text-balance lg:text-[2.35rem]">{story.quote}</blockquote>
              </>}
              <figcaption className="mt-6 border-l-2 border-[#9ee5d9] pl-4">
                <p className="text-xl font-medium">{story.name}</p>
                <p className="text-white/75">{story.treatment}</p>
              </figcaption>
            </figure>
          </div>
          {count > 1 && <div className="flex items-center gap-3">
            <button type="button" aria-label="Previous story" className={control} onClick={() => setSelected((index + count - 1) % count)}><ArrowLeft size={20} /></button>
            <button type="button" aria-label="Next story" className={control} onClick={() => setSelected((index + 1) % count)}><ArrowRight size={20} /></button>
            <span className="ml-2 text-sm text-white/75 tabular-nums">{index + 1} / {count}</span>
          </div>}
        </div>
      </div>
      {count > 1 && <ul className="mt-8 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
        {stories.map((item, i) => <li key={item.id}>
          <button type="button" onClick={() => {
            setSelected(i);
            viewer.current?.scrollIntoView({ block: "nearest" });
          }} aria-pressed={i === index}
            className="flex h-full w-full items-center gap-3 rounded-2xl border border-transparent bg-white/5 p-2 text-start transition-colors hover:bg-white/10 aria-pressed:border-[#9ee5d9] aria-pressed:bg-white/15">
            <span className="relative size-14 shrink-0 overflow-hidden rounded-xl">
              <Image src={item.poster} alt="" fill loading={i === index ? "eager" : "lazy"} sizes="56px" unoptimized={item.poster.startsWith("https://")} className="object-cover" />
            </span>
            <span>
              <span className="block font-medium">{item.name}</span>
              <span className="block text-sm text-white/75">{item.department || item.treatment}</span>
            </span>
          </button>
        </li>)}
      </ul>}
      {playing && <VideoDialog story={story} onClose={() => setPlaying(false)} />}
    </section>
  );
}
