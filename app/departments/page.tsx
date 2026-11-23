import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import DeptIcon from "@/components/DeptIcon";
import { getDepartments } from "@/lib/data";

export const instant = false;

export const metadata: Metadata = { title: "Our specialities | Srishti Hospital" };

export default async function DepartmentsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q = "" } = await searchParams;
  const all = await getDepartments();
  const term = q.trim().toLowerCase();

  // Gynaecology (our main speciality) always comes first
  const list = all
    .filter(d => !term || d.name.toLowerCase().includes(term))
    .sort((a, b) => Number(/gyn/i.test(b.name)) - Number(/gyn/i.test(a.name)));

  return (
    <section className="bg-lilac-50 py-14">
      <div className="mx-auto max-w-7xl px-4">
        <h1 className="text-center font-display text-5xl font-bold text-navy-700 md:text-6xl">Our specialities</h1>

        <form action="/departments" role="search" className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="dept-q" className="sr-only">Search departments</label>
          <input id="dept-q" name="q" defaultValue={q} placeholder="Search departments, e.g. Cardiology"
            className="w-full rounded-full border border-navy-700/20 bg-white px-6 py-3 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200" />
          <button className="rounded-full bg-navy-700 px-7 py-3 font-semibold text-white hover:bg-navy-900">Search</button>
        </form>
        {q && (
          <p className="mt-3 text-center text-sm">
            <Link href="/departments" className="font-semibold text-lilac-600 hover:underline">Clear search</Link>
          </p>
        )}

        {list.length > 0 && (
          <p className="mt-8 text-sm text-ink/70" aria-live="polite">
            Showing {list.length} {list.length === 1 ? "department" : "departments"}{q && <> for “{q}”</>}
          </p>
        )}

        {list.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-10 text-center ring-1 ring-navy-700/10">
            <p className="font-display text-3xl font-bold text-navy-700">
              {q ? "No departments match your search" : "No departments to show right now"}
            </p>
            <p className="mt-2 text-ink/70">
              {q ? "Check the spelling or try a shorter word." : "Please try again in a few minutes, or call us for help."}
            </p>
            {q && <Link href="/departments" className="mt-5 inline-block rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900">See all departments</Link>}
          </div>
        ) : (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map(d => (
              <li key={d.id}>
                <Link href={`/departments/${d.id}`}
                  className="group flex h-full flex-col rounded-2xl bg-white p-7 ring-1 ring-navy-700/10 transition-all duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.2)] hover:ring-lilac-500">
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lilac-50 text-navy-700 transition-colors duration-300 group-hover:bg-navy-700 group-hover:text-white">
                      <DeptIcon name={d.name} size={30} />
                    </span>
                    {/gyn/i.test(d.name) && (
                      <span className="rounded-full bg-lilac-500 px-3 py-1 text-xs font-semibold text-navy-900">Main speciality</span>
                    )}
                  </div>
                  <h2 className="mt-5 font-display text-3xl font-bold text-navy-700">{d.name}</h2>
                  <p className="mt-2 line-clamp-3 flex-1 text-ink/70">{d.description || "Expert care from a dedicated team of specialists."}</p>
                  <span className="mt-5 flex items-center gap-2 text-sm font-semibold text-lilac-600">
                    View department
                    <ArrowRight size={16} strokeWidth={2.5} className="transition group-hover:translate-x-1.5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}