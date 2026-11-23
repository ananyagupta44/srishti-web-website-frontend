import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import DoctorPortrait from "@/components/DoctorPortrait";
import Reveal from "@/components/Reveal";
import type { Doctor } from "@/lib/data";

export default function DoctorsShowcase({ doctors }: { doctors: Doctor[] }) {
  if (!doctors.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-28">
      <Reveal className="mx-auto max-w-3xl text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-lilac-600">Our doctors</p>
        <h2 className="mt-5 font-display text-5xl leading-[1.08] text-navy-700 md:text-6xl">Meet the people who <em className="text-lilac-600">care for you</em>.</h2>
        <p className="mx-auto mt-5 max-w-xl text-ink/70">Consultants and specialists across our departments, ready to listen.</p>
      </Reveal>

      <ul className="mt-16 flex snap-x snap-mandatory gap-8 overflow-x-auto pb-6 pr-4 lg:justify-center lg:overflow-visible">
        {doctors.slice(0, 4).map((d, i) => (
          <li key={d.id} className="w-[250px] shrink-0 snap-start sm:w-[270px]">
            <Reveal delay={i * 90}>
              <Link href={`/doctors/${d.id}`} className="group block text-center">
                <div className="relative mx-auto w-full">
                  <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full border border-lilac-500/70" />
                  <DoctorPortrait doctor={d} className="relative aspect-[3/4] rounded-t-full transition-shadow duration-500 group-hover:shadow-[0_24px_44px_rgba(13,69,128,0.28)]" />
                </div>
                <h3 className="mt-9 font-display text-3xl text-navy-700">{d.name}</h3>
                {d.designation && <p className="mt-1 text-xs uppercase tracking-[0.18em] text-lilac-600">{d.designation}</p>}
                <p className="mt-2 text-sm text-ink/65">
                  {[d.departmentName, d.experienceYears != null ? `${d.experienceYears} years` : null].filter(Boolean).join("  ·  ")}
                </p>
                {d.qualification && <p className="mt-1 text-sm italic text-ink/55">{d.qualification}</p>}
                <span className="mt-4 inline-flex items-center gap-1 text-sm text-navy-700 underline-offset-4 group-hover:underline">View profile <ArrowUpRight size={14} aria-hidden="true" /></span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>

      <div className="mt-12 text-center">
        <Link href="/doctors" className="inline-block rounded-full border border-navy-700 px-9 py-3 text-navy-700 transition-colors hover:bg-navy-700 hover:text-white">
          See all {doctors.length} doctors
        </Link>
      </div>
    </section>
  );
}