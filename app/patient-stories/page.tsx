import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import StoryGallery from "./StoryGallery";
import { storyIndex } from "@/lib/content";

export const metadata: Metadata = { title: "Patient stories | Srishti Hospital", description: "Hear from the people we have cared for." };

export default async function PatientStoriesPage() {
  const { stories, sample } = await storyIndex();
  return (
    <div className="bg-linear-to-br from-[#082e44] via-[#0a3549] to-[#10474e] text-white">
      <div className="mx-auto max-w-[1200px] px-5 pt-10 pb-16 sm:px-10">
        <header className="mb-7 text-center">
          <h1 className="font-display text-5xl font-medium tracking-tight sm:text-6xl">Patient stories</h1>
          <p className="mt-3 text-lg text-white/80">In their own words, from the first visit to recovery.</p>
          {sample && <p className="mt-3 inline-block rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-950">Preview · Fictional stories</p>}
        </header>
        {stories.length ? <StoryGallery stories={stories} /> : (
          <section className="relative isolate overflow-hidden rounded-[2rem] px-7 py-20 text-center">
            <Image src="/about/reception.jpg" alt="" fill sizes="100vw" className="-z-20 object-cover" />
            <div className="absolute inset-0 -z-10 bg-navy-900/80" />
            <h2 className="font-display text-3xl">Patient stories are coming soon.</h2>
            <p className="mt-3 text-white/85">In the meantime, get to know the people who will care for you.</p>
            <Link className="mt-6 inline-block rounded-full bg-white px-6 py-3 font-medium text-navy-900 hover:bg-lilac-100" href="/doctors">Meet our doctors</Link>
          </section>
        )}
      </div>
    </div>
  );
}
