"use client";

import { useRef, useState } from "react";
import { MapPin, Phone, Search, UserSearch, X } from "lucide-react";
import DoctorCard from "@/components/DoctorCard";
import type { Doctor } from "@/lib/data";
import { SITE } from "@/lib/site";

interface Props {
  doctors: Doctor[];
  departments: { id: string; name: string; count: number }[];
  initialQuery: string;
  initialSelection: string[];
}

export default function Directory({ doctors, departments, initialQuery, initialSelection }: Props) {
  const [query, setQuery] = useState(initialQuery);
  const [selected, setSelected] = useState(initialSelection);
  const [departmentSearch, setDepartmentSearch] = useState("");
  const summary = useRef<HTMLDivElement>(null);
  const term = query.trim().toLowerCase();
  const filtered = Boolean(term || selected.length);
  const options = departments.filter(d => d.name.toLowerCase().includes(departmentSearch.trim().toLowerCase()));
  const results = doctors.filter(d =>
    (!selected.length || selected.includes(String(d.departmentId))) &&
    (!term || [d.name, d.designation, d.departmentName, d.qualification].some(value => value?.toLowerCase().includes(term)))
  );

  function update(text: string, ids: string[]) {
    // A filter can be changed from the sticky sidebar while far down the directory.
    if (summary.current && summary.current.getBoundingClientRect().top < 80) {
      summary.current.scrollIntoView({ behavior: "instant", block: "start" });
    }
    setQuery(text);
    setSelected(ids);
    // Keep filtered links shareable without refetching the directory on every keystroke.
    const url = new URL(window.location.href);
    if (text) url.searchParams.set("q", text);
    else url.searchParams.delete("q");
    url.searchParams.delete("department");
    ids.forEach(id => url.searchParams.append("department", id));
    window.history.replaceState(null, "", url);
  }

  function toggle(id: string) {
    update(query, selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]);
  }

  function reset() {
    setDepartmentSearch("");
    update("", []);
  }

  return (
    <>
      <header className="directory-heading">
        <h1>Find a doctor</h1>
        <label className="directory-input">
          <Search size={20} strokeWidth={1.6} aria-hidden />
          <input type="search" name="q" value={query} onChange={e => update(e.target.value, selected)}
            placeholder="Doctor name or speciality" aria-label="Search by doctor name or speciality" />
        </label>
      </header>
      <div className="directory-content">
        <aside className="directory-sidebar" aria-label="Doctor filters">
          <div className="directory-filter">
            <div className="flex items-center justify-between gap-3">
              <h2 id="department-label">Departments</h2>
              <button type="button" className="directory-reset" disabled={!filtered && !departmentSearch} onClick={reset}>Clear all</button>
            </div>
            <label className="directory-input">
              <Search size={17} strokeWidth={1.6} aria-hidden />
              <input type="search" value={departmentSearch} onChange={e => setDepartmentSearch(e.target.value)}
                placeholder="Search departments" aria-label="Search departments" />
            </label>
            <div className="directory-options" role="group" aria-labelledby="department-label">
              {options.map(d => {
                const checked = selected.includes(d.id);
                return (
                  <label key={d.id}>
                    <input type="checkbox" name="department" value={d.id} checked={checked}
                      disabled={!d.count && !checked} onChange={() => toggle(d.id)} />
                    <span>{d.name}</span>
                    <span className="tabular-nums" aria-hidden>{d.count}</span>
                  </label>
                );
              })}
              {!options.length && <p className="py-3 text-sm text-ink/70" role="status">
                {departments.length ? "No departments match your search." : "No departments available."}
              </p>}
            </div>
          </div>
          <a className="directory-help" href={"tel:" + SITE.contactTel}>
            <Phone size={20} strokeWidth={1.6} aria-hidden />
            <span>Need help choosing a doctor?<span className="mt-1 block text-navy-700">{SITE.contactNumber}</span></span>
          </a>
        </aside>

        <section className="min-w-0" aria-label="Doctors">
          <div className="directory-summary" ref={summary}>
            <p aria-live="polite" aria-atomic="true">{results.length} {results.length === 1 ? "doctor" : "doctors"}{filtered && " found"}</p>
            <span className="inline-flex items-center gap-1.5 text-sm"><MapPin size={16} strokeWidth={1.6} aria-hidden /> Jagatpura, Jaipur</span>
          </div>
          {selected.length > 0 && <div className="mt-4 flex flex-wrap gap-2">
            {selected.map(id => {
              const name = departments.find(d => d.id === id)?.name ?? "Unknown department";
              return <button key={id} type="button" className="directory-chip" aria-label={"Remove " + name} onClick={() => toggle(id)}>
                {name}<X size={15} aria-hidden />
              </button>;
            })}
          </div>}
          {results.length ? (
            <ul className="divide-y divide-navy-900/15">
              {results.map(d => <li key={d.id}><DoctorCard doctor={d} /></li>)}
            </ul>
          ) : (
            <div className="py-16 text-center">
              <UserSearch size={40} strokeWidth={1.4} className="mx-auto text-[#086e6b]" aria-hidden />
              <h2 className="mt-4 text-2xl tracking-tight text-navy-900">
                {filtered ? "No doctors match your search" : "No doctors to show right now"}
              </h2>
              <p className="mt-2 text-ink/70">{filtered ? "Try a different name or change your departments." : "Please try again in a few minutes, or call us to book."}</p>
              {filtered && <button type="button" onClick={reset} className="mt-5 text-navy-700 underline underline-offset-4">See all doctors</button>}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
