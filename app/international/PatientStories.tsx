"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Play, Quote } from "lucide-react";
import { VideoDialog } from "@/components/StoryCard";
import type { Story } from "@/lib/content";
import { useCare } from "./language";

export default function PatientStories({ stories, sample }: { stories: Story[]; sample: boolean }) {
  const { tr, locale } = useCare();
  const [playing, setPlaying] = useState<Story | null>(null);
  const track = useRef<HTMLUListElement>(null);

  function move(direction: number) {
    const row = track.current;
    if (!row?.firstElementChild) return;
    const current = Math.abs(row.scrollLeft);
    const end = row.scrollWidth - row.clientWidth;
    const step = row.firstElementChild.clientWidth + 20;
    const next = direction > 0 && current >= end - 2 ? 0 :
      direction < 0 && current <= 2 ? end : current + step * direction;
    row.scrollTo({ left: locale === "ar" ? -next : next,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const control = "rounded-full border p-3 hover:bg-white rtl:rotate-180 " +
    (stories.length === 2 ? "sm:hidden" : stories.length === 3 ? "lg:hidden" : "");
  return (
    <section id="stories" className="scroll-mt-28 bg-linear-to-b from-white to-[#eef9fb] py-14">
      <div className="mx-auto max-w-[1250px] px-5 text-center sm:px-10">
        <h2 className="font-display text-4xl font-medium text-[#00788a] sm:text-5xl">{tr("Patient stories")}</h2>
        {sample && <p className="mt-4 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-950">{tr("Preview · Fictional stories")}</p>}
        {stories.length ? <>
          <ul ref={track} className="mt-7 flex snap-x snap-mandatory gap-5 overflow-x-auto p-2 pb-5 [scrollbar-width:thin]">
            {stories.map(story => (
              <li key={story.id} className="flex w-[91%] shrink-0 snap-center flex-col overflow-hidden rounded-2xl bg-white text-start shadow-md ring-1 ring-navy-900/5 sm:w-[calc((100%-20px)/2)] lg:w-[calc((100%-40px)/3)]">
                <figure className="flex grow flex-col gap-4 p-6">
                  <Quote className="rotate-180 fill-[#00788a] text-[#00788a]" size={25} aria-hidden />
                  <blockquote className="text-lg leading-relaxed text-navy-900" dir="auto">{tr(story.quote || story.treatment)}</blockquote>
                  <figcaption className="mt-auto">
                    <p className="font-display text-xl font-medium text-navy-900">{story.name}</p>
                    <p className="text-sm text-ink/70">{tr(story.department || story.treatment)}</p>
                  </figcaption>
                </figure>
                <div className="relative aspect-video overflow-hidden bg-[#005772]">
                  <Image src={story.poster} alt="" fill unoptimized={story.poster.startsWith("https://")} sizes="(min-width: 800px) 380px, 90vw" className="object-cover" />
                  {story.videoUrl && <button type="button" aria-label={tr("Watch story") + " · " + story.name} onClick={() => setPlaying(story)}
                    className="absolute inset-0 grid place-items-center bg-[#005e78]/60 transition-colors hover:bg-[#005e78]/35">
                    <span className="grid size-14 place-items-center rounded-full bg-white text-[#00788a]"><Play fill="currentColor" /></span>
                    <span className="absolute inset-x-4 bottom-3 flex justify-between font-medium text-white"><span>{tr("Watch story")}</span><bdi>{story.duration}</bdi></span>
                  </button>}
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex items-center justify-center gap-4 text-[#006c80]">
            {stories.length > 1 && <button type="button" aria-label={tr("Previous story")} onClick={() => move(-1)} className={control}><ArrowLeft size={18} /></button>}
            <Link href="/patient-stories" className="font-semibold underline-offset-4 hover:underline">{tr("All patient stories")}</Link>
            {stories.length > 1 && <button type="button" aria-label={tr("Next story")} onClick={() => move(1)} className={control}><ArrowRight size={18} /></button>}
          </div>
        </> : <div className="mt-7 rounded-3xl bg-white p-10 shadow-sm">
          <p className="text-lg">{tr("Patient stories are coming soon.")}</p>
          <Link href="/doctors" className="mt-4 inline-block font-medium text-navy-700 underline">{tr("Find a doctor")}</Link>
        </div>}
        {playing && <VideoDialog story={playing} onClose={() => setPlaying(null)} />}
      </div>
    </section>
  );
}
