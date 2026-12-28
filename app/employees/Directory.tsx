"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown, GraduationCap, Search } from "lucide-react";

export interface Profile {
  id: string; name: string; department: string; designation: string; description: string;
  photoUrl: string; qualifications: string; languages: string; additionalText: string;
}

function Portrait({ person, tone }: { person: Profile; tone: string }) {
  const [failed, setFailed] = useState(false);
  const initials = person.name.replace(/^Dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return <div className={"relative grid size-16 shrink-0 place-items-center overflow-hidden rounded-full ring-2 ring-white/20 " + tone}>
    {person.photoUrl && !failed
      ? <Image src={person.photoUrl} alt={person.name} unoptimized fill className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105" onError={() => setFailed(true)} />
      : <span className="font-display text-2xl font-medium text-navy-900" aria-hidden="true">{initials}</span>}
  </div>;
}

export default function Directory({ people }: { people: Profile[] }) {
  const [term, setTerm] = useState("");
  const [department, setDepartment] = useState("");
  const options = Array.from(new Set(people.map(p => p.department).filter(Boolean))).sort();
  const matching = people.filter(p => (!department || department === p.department) &&
    [p.name, p.designation, p.department].join(" ").toLowerCase().includes(term.trim().toLowerCase()));
  return <>
    <div className="flex flex-col gap-3 md:flex-row">
      <label className="flex flex-1 items-center gap-3 rounded-xl border border-navy-700/20 bg-white px-4 py-3">
        <Search size={19} className="shrink-0 text-navy-700" />
        <input aria-label="Search staff" placeholder="Search by name or role" value={term} onChange={e => setTerm(e.target.value)} className="w-full min-w-0" />
      </label>
      <select className="rounded-xl border border-navy-700/20 bg-white px-4 py-3 md:max-w-xs" aria-label="Department" value={department} onChange={e => setDepartment(e.target.value)}>
        <option value="">All departments</option>
        {options.map(d => <option key={d}>{d}</option>)}
      </select>
    </div>
    <p className="my-4 text-sm text-ink/70" role="status">{matching.length ? matching.length + (matching.length === 1 ? " team member" : " team members") : "No matches. Try another name or department."}</p>
    <Profiles people={matching} />
  </>;
}

const tones = ["bg-[#bdece4]", "bg-lilac-200", "bg-[#ffe1c6]", "bg-[#c9e3fa]"];

export function Profiles({ people, leadership = false }: { people: Profile[]; leadership?: boolean }) {
  return (
    <ul className={leadership ? "divide-y divide-white/15" : "grid items-start gap-5 sm:grid-cols-2 lg:grid-cols-3"}>
      {people.map((p, index) => (
        <li key={p.id} className={leadership ? "group py-4 last:pb-1" : "group rounded-3xl bg-white p-5 text-navy-900 shadow-sm ring-1 ring-navy-900/5 transition-shadow hover:shadow-md"}>
          <div className="flex items-center gap-4">
            <Portrait person={p} tone={tones[index % tones.length]} />
            <div className="min-w-0 wrap-anywhere">
              {p.department && <p className={leadership ? "text-sm text-[#bdece4]" : "text-sm text-[#18756e]"}>{p.department}</p>}
              <h3 className="font-display text-xl leading-tight font-medium sm:text-2xl">{p.name}</h3>
              {p.designation && <p className="mt-0.5 text-sm opacity-85">{p.designation}</p>}
            </div>
          </div>
          {p.qualifications && <p className="mt-4 flex items-start gap-2 text-sm"><GraduationCap size={18} className="shrink-0" />{p.qualifications}</p>}
          {(p.description || p.additionalText || p.languages) && (
            <details className="group/bio mt-4 border-t border-current/15 pt-3 text-sm">
              <summary className="flex cursor-pointer items-center justify-between font-medium">
                <span className="group-open/bio:hidden">View profile</span><span className="hidden group-open/bio:block">Hide profile</span>
                <ChevronDown size={18} className="transition-transform group-open/bio:rotate-180" />
              </summary>
              {[p.description, p.additionalText].filter(Boolean).map((part, i) =>
                <p key={i} className="mt-3 leading-relaxed whitespace-pre-line opacity-90">{part}</p>)}
              {p.languages && <p className="mt-3">Languages · {p.languages}</p>}
            </details>
          )}
        </li>
      ))}
    </ul>
  );
}
