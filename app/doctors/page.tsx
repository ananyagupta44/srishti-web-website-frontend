import Link from "next/link";
import type { Metadata } from "next";
import { Search, UserSearch } from "lucide-react";
import DoctorCard from "@/components/DoctorCard";
import { getDepartments, getDoctors } from "@/lib/data";

export const instant = false;

export const metadata: Metadata = { title: "Find a doctor | Srishti Hospital" };

export default async function DoctorsPage({ searchParams }: { searchParams: Promise<{ q?: string; department?: string }> }) {
  const { q = "", department = "" } = await searchParams;
  const [doctors, departments] = await Promise.all([getDoctors({ q, department }), getDepartments()]);
  const activeDept = departments.find(d => String(d.id) === department);
  const filtered = Boolean(q || department);

  const field = "w-full rounded-full border border-navy-700/20 bg-white px-6 py-3 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200";

  return (
    <section className="bg-lilac-50 py-14">
      <div className="mx-auto max-w-7xl px-4">
        <h1 className="text-center font-display text-5xl font-bold text-navy-700 md:text-6xl">Find a doctor</h1>

        <form action="/doctors" role="search" className="mx-auto mt-8 grid max-w-4xl gap-3 md:grid-cols-[1fr_1fr_auto]">
          <div>
            <label htmlFor="d-q" className="sr-only">Doctor name or condition</label>
            <input id="d-q" name="q" defaultValue={q} placeholder="Doctor name or speciality" className={field} />
          </div>
          <div>
            <label htmlFor="d-dept" className="sr-only">Department</label>
            <select id="d-dept" name="department" defaultValue={department} className={field}>
              <option value="">All departments</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          </div>
          <button className="flex items-center justify-center gap-2 rounded-full bg-navy-700 px-8 py-3 font-semibold text-white hover:bg-navy-900">
            <Search size={18} strokeWidth={2} aria-hidden="true" /> Search
          </button>
        </form>
        {filtered && (
          <p className="mt-3 text-center text-sm">
            <Link href="/doctors" className="font-semibold text-lilac-600 hover:underline">Clear filters</Link>
          </p>
        )}

        {doctors.length > 0 && (
          <p className="mt-8 text-sm text-ink/70" aria-live="polite">
            Showing {doctors.length} {doctors.length === 1 ? "doctor" : "doctors"}
            {activeDept && <> in {activeDept.name}</>}{q && <> for “{q}”</>}
          </p>
        )}

        {doctors.length === 0 ? (
          <div className="mt-10 rounded-2xl bg-white p-10 text-center ring-1 ring-navy-700/10">
            <UserSearch size={44} strokeWidth={1.5} className="mx-auto text-lilac-600" aria-hidden="true" />
            <p className="mt-3 font-display text-3xl font-bold text-navy-700">
              {filtered ? "No doctors match your search" : "No doctors to show right now"}
            </p>
            <p className="mt-2 text-ink/70">
              {filtered ? "Try a different name or choose all departments." : "Please try again in a few minutes, or call us to book."}
            </p>
            {filtered && <Link href="/doctors" className="mt-5 inline-block rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900">See all doctors</Link>}
          </div>
        ) : (
          <ul className="mt-6 grid gap-x-6 gap-y-16 pb-8 md:grid-cols-2 lg:grid-cols-3">
            {doctors.map(d => <li key={d.id}><DoctorCard doctor={d} /></li>)}
          </ul>
        )}
      </div>
    </section>
  );
}