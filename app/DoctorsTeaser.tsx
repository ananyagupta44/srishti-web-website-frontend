import Link from "next/link";
import DoctorAvatar from "@/components/DoctorAvatar";
import Reveal from "@/components/Reveal";
import type { Doctor } from "@/lib/data";

export default function DoctorsTeaser({ doctors }: { doctors: Doctor[] }) {
  const list = doctors.slice(0, 4);
  if (!list.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      <Reveal className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="font-display text-5xl font-bold text-navy-700 md:text-6xl">Meet our doctors</h2>
        <Link href="/doctors" className="font-semibold text-lilac-600 hover:underline">See all doctors</Link>
      </Reveal>
      <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {list.map((d, i) => (
          <li key={d.id}>
            <Reveal delay={i * 90} className="h-full">
              <Link href={`/doctors/${d.id}`} className="flex h-full flex-col items-center rounded-3xl bg-white p-7 text-center ring-1 ring-navy-700/10 transition-all duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.2)] hover:ring-lilac-500">
                <DoctorAvatar name={d.name} image={d.image} size={96} />
                <h3 className="mt-4 font-display text-3xl font-bold leading-tight text-navy-700">{d.name}</h3>
                {d.designation && <p className="mt-1 text-sm text-ink/70">{d.designation}</p>}
                {d.departmentName && <p className="text-sm text-ink/60">{d.departmentName}</p>}
                <span className="mt-4 text-sm font-semibold text-lilac-600">View profile</span>
              </Link>
            </Reveal>
          </li>
        ))}
      </ul>
    </section>
  );
}