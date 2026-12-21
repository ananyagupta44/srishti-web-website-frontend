import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight, UsersRound } from "lucide-react";
import { BASE, listOf } from "@/lib/api";
import Directory, { type Profile } from "./Directory";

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
        profiles.push({
          id: String(row.id), name, designation: text(row.designation), department: text(row.department),
          description: text(row.description), qualifications: text(row.qualifications), languages: text(row.languages),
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
  const people = await getProfiles();
  return (
    <div className="bg-lilac-50 pb-20">
      <header className="relative isolate overflow-hidden bg-navy-900 text-white">
        <Image src="/about/reception.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-900 via-navy-900/90 to-navy-900/30" />
        <div className="mx-auto max-w-7xl px-5 pt-16 pb-28 md:pt-24">
          <div className="flex items-center gap-3 text-sm font-semibold uppercase tracking-widest text-lilac-200"><UsersRound size={20} /> Srishti Hospital</div>
          <h1 className="mt-5 font-display text-5xl font-bold md:text-7xl">Employee Corner</h1>
          <p className="mt-5 max-w-xl text-lg text-white/90">Meet the people behind your care, from hospital leadership to the teams who welcome you, treat you and support your recovery.</p>
        </div>
      </header>
      <div className="relative mx-auto -mt-10 max-w-7xl px-5">
        {people?.length ? <Directory people={people} /> : (
          <section className="rounded-3xl bg-white p-8 shadow-sm">
            <h2 className="font-display text-3xl font-semibold text-navy-700">Looking for a member of our team?</h2>
            <p className="mt-3 text-ink/70">{people ? "No profiles have been published yet." : "The staff directory is temporarily unavailable."} Our reception team can help you reach the right department.</p>
            <div className="mt-6 flex flex-wrap gap-5 font-semibold text-navy-700">
              <Link className="flex items-center gap-1 hover:underline" href="/contact">Contact us <ArrowUpRight size={16} /></Link>
              <Link className="hover:underline" href="/doctors">Find a doctor</Link>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
