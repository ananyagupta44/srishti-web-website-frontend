import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "@/components/icons";
import DeptLogo from "@/components/DeptLogo";
import { getDepartments } from "@/lib/data";
import { resolveDeptLogo } from "@/lib/departmentLogos";

export const instant = false;

export const metadata: Metadata = { title: "Our specialities | Srishti Hospital" };

export default async function DepartmentsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const all = await getDepartments();
  const term = q.trim().toLowerCase();

  // Gynaecology stays first in the list
  const list = all
    .filter((d) => !term || d.name.toLowerCase().includes(term))
    .sort((a, b) => Number(/gyn/i.test(b.name)) - Number(/gyn/i.test(a.name)));

  return (
      <section className="bg-lilac-50 py-14 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-lilac-600">
              Clinical Excellence
            </p>
            <h1 className="mt-2 font-display text-5xl font-bold text-navy-700 md:text-6xl">
              Our specialities
            </h1>
            <p className="mx-auto mt-3 max-w-xl text-ink/70">
              Explore our dedicated departments and connect with experienced specialists.
            </p>
          </div>

          <form
            action="/departments"
            role="search"
            className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row sm:items-center"
          >
            <label htmlFor="dept-q" className="sr-only">
              Search departments
            </label>
            <input
              id="dept-q"
              name="q"
              defaultValue={q}
              placeholder="Search departments, e.g. Urology"
              className="w-full rounded-full border border-navy-700/20 bg-white px-6 py-3 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200"
            />
            <button className="rounded-full bg-navy-700 px-7 py-3 font-semibold text-white transition hover:bg-navy-900">
              Search
            </button>
          </form>

          {q && (
            <p className="mt-3 text-center text-sm">
              <Link href="/departments" className="font-semibold text-lilac-600 hover:underline">
                Clear search
              </Link>
            </p>
          )}

          {list.length > 0 && (
            <p
              className="mt-8 mb-5 text-sm text-ink/70"
              aria-live="polite"
            >
              Showing {list.length} {list.length === 1 ? "department" : "departments"}
              {q && <>&nbsp;for “{q}”</>}
            </p>
          )}

          {list.length === 0 ? (
            <div className="mt-10 rounded-3xl bg-white p-10 text-center shadow-[0_18px_48px_rgba(30,48,100,0.1)] ring-1 ring-lilac-200">
              <p className="font-display text-3xl font-bold text-navy-700">
                {q ? "No departments match your search" : "No departments to show right now"}
              </p>
              <p className="mt-2 text-ink/70">
                {q
                  ? "Check the spelling or try a shorter word."
                  : "Please try again in a few minutes, or call us for help."}
              </p>
              {q && (
                <Link
                  href="/departments"
                  className="mt-5 inline-block rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900"
                >
                  See all departments
                </Link>
              )}
            </div>
          ) : (
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((d) => {
                const logoUrl = resolveDeptLogo(d.name, d.image);

                return (
                  <li key={d.id}>
                    <Link
                      href={`/departments/${d.id}`}
                      className="group relative flex h-full flex-col overflow-hidden rounded-3xl bg-white p-5 text-navy-700 shadow-[0_12px_34px_rgba(30,48,100,0.08)] ring-1 ring-lilac-200/80 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-[0_24px_50px_rgba(13,69,128,0.18)] hover:ring-lilac-500"
                    >
                      {/* Top accent bar */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r from-navy-700 via-lilac-500 to-sky-400"
                      />

                      {/* Logo showcase */}
                      <div className="relative mt-2 flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lilac-100 via-white to-sky-50 p-4 ring-1 ring-lilac-200/70 transition-colors duration-300 group-hover:from-lilac-200/80 group-hover:to-sky-100">
                        <span
                          aria-hidden="true"
                          className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-lilac-300/30"
                        />
                        <span
                          aria-hidden="true"
                          className="absolute -bottom-12 -left-8 h-32 w-32 rounded-full bg-sky-300/25"
                        />
                        <div className="relative transition-transform duration-300 group-hover:scale-105">
                          <DeptLogo id={d.id} name={d.name} src={logoUrl} size={156} />
                        </div>
                      </div>

                      <h2 className="mt-5 font-display text-2xl font-bold text-navy-700 md:text-3xl">
                        {d.name}
                      </h2>

                      <span className="mt-auto" />

                      <span className="mt-4 inline-flex items-center gap-2 self-start rounded-full bg-lilac-100 px-4 py-2 text-sm font-semibold text-navy-700 transition-colors duration-300 group-hover:bg-navy-700 group-hover:text-white">
                        View department
                        <ArrowRight
                          size={16}
                          strokeWidth={2.5}
                          className="transition group-hover:translate-x-1.5"
                          aria-hidden="true"
                        />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
  );
}
