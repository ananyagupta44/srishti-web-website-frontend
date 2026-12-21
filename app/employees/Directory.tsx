"use client";

import { useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";

export interface Profile {
  id: string; name: string; department: string; designation: string; description: string;
  photoUrl: string; qualifications: string; languages: string;
}

function Portrait({ person }: { person: Profile }) {
  const [failed, setFailed] = useState(false);
  const initials = person.name.split(/\s+/).slice(0, 2).map(word => word[0]).join("");
  return <div className="relative grid aspect-[5/4] place-items-center overflow-hidden bg-linear-to-br from-lilac-200 to-lilac-50">
    {person.photoUrl && !failed
      ? <Image src={person.photoUrl} alt={person.name} unoptimized fill className="object-cover object-top transition-transform duration-500 motion-safe:group-hover:scale-105" onError={() => setFailed(true)} />
      : <span className="font-display text-6xl font-bold text-navy-700" aria-hidden="true">{initials}</span>}
  </div>;
}

export default function Directory({ people }: { people: Profile[] }) {
  const [term, setTerm] = useState("");
  const [department, setDepartment] = useState("");
  const options = Array.from(new Set(people.map(p => p.department).filter(Boolean))).sort();
  const matching = people.filter(p => (!department || department === p.department) &&
    [p.name, p.designation, p.department].join(" ").toLowerCase().includes(term.trim().toLowerCase()));
  return <>
    <div className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm md:flex-row">
      <label className="flex flex-1 items-center gap-3 rounded-xl border border-navy-700/20 px-4 py-3">
        <Search size={19} className="shrink-0 text-navy-700" />
        <input aria-label="Search staff" placeholder="Search by name or role" value={term} onChange={e => setTerm(e.target.value)} className="w-full min-w-0" />
      </label>
      <select className="rounded-xl border border-navy-700/20 bg-white px-4 py-3 md:max-w-xs" aria-label="Department" value={department} onChange={e => setDepartment(e.target.value)}>
        <option value="">All departments</option>
        {options.map(d => <option key={d}>{d}</option>)}
      </select>
    </div>
    <p className="my-6 text-sm text-ink/70" role="status">{matching.length ? matching.length + (matching.length === 1 ? " team member" : " team members") : "No matches. Try another name or department."}</p>
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {matching.map(p => <li key={p.id} className="group overflow-hidden rounded-3xl bg-white shadow-sm ring-1 ring-navy-700/5">
        <Portrait person={p} />
        <div className="p-6">
          <p className="text-sm font-semibold tracking-wide text-lilac-600">{p.department}</p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-navy-900">{p.name}</h2>
          <p className="font-medium text-navy-700">{p.designation}</p>
          {p.qualifications && <p className="mt-1 text-sm">{p.qualifications}</p>}
          {p.description && <p className="mt-4 whitespace-pre-line text-ink/75">{p.description}</p>}
          {p.languages && <p className="mt-4 text-sm">Languages · {p.languages}</p>}
        </div>
      </li>)}
    </ul>
  </>;
}
