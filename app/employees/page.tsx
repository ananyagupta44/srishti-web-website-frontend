import type { Metadata } from "next";
import Link from "next/link";
import { sampleEmployees } from "./samples";
import { ArrowDown, ArrowUpRight, UsersRound } from "lucide-react";
import { BASE, listOf } from "@/lib/api";
import { management, managementIndex, readBiography } from "@/lib/staff";
import Directory, { Profiles, type Profile } from "./Directory";

export const instant = false;
export const metadata: Metadata = { title: "Employee Corner | Srishti Hospital" };

interface PublicPage { totalPages?: number; page?: { totalPages?: number } }
const text = (v: unknown) => typeof v === "string" ? v.trim() : "";

async function getProfiles(): Promise<Profile[] | null> {
  const profiles: Profile[] = [];
  try {
    let page = 0;
    let pages = 1;
    while (page < pages) {
      // This request is deliberately anonymous. Never use the private employee list here.
      const response = await fetch(BASE + "/employees/public?page=" + page + "&size=100", {
        cache: "no-store", signal: AbortSignal.timeout(8000),
      });
      if (!response.ok) return null;
      const data: PublicPage = await response.json();
      const rows = listOf<Record<string, unknown>>(data);
      if (!rows.length) break;
      for (const row of rows) {
        const name = text(row.name);
        if (row.active === false || row.published === false || !name || row.id == null) continue;
        const photo = text(row.photoUrl);
        const bio = readBiography(text(row.description));
        profiles.push({
          id: String(row.id), name, designation: text(row.designation), department: text(row.department),
          description: bio.description, additionalText: bio.additionalText,
          qualifications: text(row.qualifications) || text(row.qualification) || bio.qualifications,
          languages: text(row.languages),
          photoUrl: /^https:\/\//i.test(photo) ? photo : "",
        });
      }
      pages = data.totalPages ?? data.page?.totalPages ?? 1;
      page++;
    }
    const ceo = (p: Profile) => /\b(ceo|chief executive officer)\b/i.test(p.designation);
    return profiles.sort((a, b) => Number(ceo(b)) - Number(ceo(a)));
  } catch { return null; }
}

export default async function Page() {
  const published = await getProfiles();
  const staff = published?.filter(person => managementIndex(person.name) < 0);
  const preview = process.env.NODE_ENV === "development" && !staff?.length;
  const people = preview ? sampleEmployees : staff;
  const leaders = management.map(({ name }, index): Profile =>
    published?.find(person => managementIndex(person.name) === index) ?? {
      id: "management-" + index, name, department: "", designation: "", photoUrl: "",
      qualifications: "", description: "", additionalText: "", languages: "",
    }
  );

  return (
    <div className="bg-[#f6f9fb] pb-20">
      <div className="relative isolate overflow-hidden bg-linear-to-br from-[#def5f2] via-[#edf6fc] to-lilac-100">
        <div aria-hidden="true" className="absolute -bottom-96 left-1/3 -z-10 size-[42rem] rounded-full border-[4rem] border-white/35 outline-2 outline-offset-12 outline-white/50" />
        <div className="mx-auto grid max-w-[1200px] items-center gap-8 px-5 py-10 sm:px-9 md:grid-cols-[1fr_1.1fr] lg:gap-16 lg:py-14">
          <header>
            <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-[0.18em] text-[#196962]"><UsersRound size={20} /> Our people</div>
            <h1 className="mt-4 font-display text-5xl leading-[1.02] font-medium tracking-tight text-navy-900 lg:text-7xl">Employee <span className="text-[#18756e]">Corner</span></h1>
            <p className="mt-5 max-w-md text-lg leading-relaxed text-ink/75">Meet the people who lead Srishti Hospital and the teams who look after you throughout your visit.</p>
            <a href="#employees" className="mt-6 inline-flex items-center gap-4 rounded-full bg-navy-900 px-5 py-3 font-medium text-white transition-colors hover:bg-navy-700">Explore the team <ArrowDown size={17} /></a>
          </header>
          <section aria-labelledby="management" className="rounded-[2rem] bg-navy-900 p-6 text-white shadow-xl shadow-navy-900/15 sm:px-8">
            <h2 id="management" className="mb-1 font-display text-3xl font-medium">Management</h2>
            <Profiles people={leaders} leadership />
          </section>
        </div>
      </div>
      <section id="employees" className="mx-auto max-w-[1200px] scroll-mt-40 px-5 pt-10 sm:px-9">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h2 className="font-display text-4xl font-medium text-navy-900">Employees</h2>
          {preview && <span className="rounded-full bg-amber-100 px-3 py-1 text-sm text-amber-950">Preview · Fictional staff</span>}
        </div>
        {people?.length ? <Directory people={people} /> : (
          <div className="rounded-3xl bg-white p-8 shadow-sm">
            <h3 className="font-display text-2xl text-navy-900">Looking for a member of our team?</h3>
            <p className="mt-3 text-ink/70">{people ? "No profiles have been published yet." : "The staff directory is temporarily unavailable."} Our reception team can help you reach the right department.</p>
            <div className="mt-6 flex flex-wrap gap-5 font-medium text-navy-700">
              <Link className="flex items-center gap-1 hover:underline" href="/contact">Contact us <ArrowUpRight size={16} /></Link>
              <Link className="hover:underline" href="/doctors">Find a doctor</Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
