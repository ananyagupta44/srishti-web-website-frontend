import Link from "next/link";
import { ArrowRight } from "@/components/icons";
import StoryCard from "@/components/StoryCard";
import { getStories } from "@/lib/content";

export default async function PatientStoriesSection() {
  const stories = await getStories();
  if (!stories.length) return null;
  return (
    <section aria-labelledby="stories-title" className="relative overflow-hidden bg-navy-900 py-20 text-white md:py-24">
      <div aria-hidden="true" className="pointer-events-none absolute -left-32 top-0 h-96 w-96 rounded-full bg-lilac-500/25 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-red-600/20 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex items-center gap-5">
            <span aria-hidden="true" className="hidden h-px w-20 bg-white/60 md:block" />
            <h2 id="stories-title" className="font-display text-5xl font-bold uppercase leading-[1.05] md:text-6xl">Patient<br />stories</h2>
          </div>
          <Link href="/patient-stories" className="inline-flex items-center gap-2 font-semibold underline-offset-4 hover:underline">Watch all stories <ArrowRight size={18} aria-hidden="true" /></Link>
        </div>

        <ul className="no-scrollbar -mx-4 mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth px-4 pb-6 pt-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {stories.map(s => (
            <li key={s.id} className="w-[72vw] shrink-0 snap-center sm:w-[300px] lg:w-[310px]"><StoryCard story={s} /></li>
          ))}
        </ul>
      </div>
    </section>
  );
}
