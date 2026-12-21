import type { Metadata } from "next";
import StoryCard from "@/components/StoryCard";
import { getStories } from "@/lib/content";

export const metadata: Metadata = { title: "Patient stories | Srishti Hospital", description: "Hear from the people we have cared for." };

export default async function PatientStoriesPage() {
  const stories = await getStories();
  return (
    <>
      <section className="relative overflow-hidden bg-navy-900 py-16 text-white md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-lilac-500/25 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-red-600/20 blur-3xl" />
        <div className="relative mx-auto max-w-7xl px-4">
          <h1 className="font-display text-5xl font-bold leading-none md:text-7xl">Patient stories</h1>
          <p className="mt-4 max-w-md text-xl text-white/80">Hear from the people we have cared for.</p>
        </div>
      </section>
      <section className="bg-navy-900 pb-20">
        <div className="mx-auto max-w-7xl px-4">
          {!stories.length && <p className="text-white">No patient stories are available right now.</p>}
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {stories.map(s => <li key={s.id}><StoryCard story={s} /></li>)}
          </ul>
        </div>
      </section>
    </>
  );
}
