"use client";
import { useState } from "react";

interface Dept { id: number | string; name: string }
const field =
  "mt-1 w-full rounded-lg border border-white/30 bg-white px-3 py-3 text-ink outline-none focus:border-lilac-200 focus:ring-2 focus:ring-lilac-200/30";

const label = "block text-sm font-semibold text-white";

export default function QuickPanel({ departments }: { departments: Dept[] }) {
  const [tab, setTab] = useState<"book" | "find">("book");
  const tabCls = (t: string) =>
  `px-6 py-3 font-display text-xl font-bold transition-colors ${
    tab === t
      ? "bg-navy-700 text-white"
      : "bg-navy-600 text-white/85 hover:bg-navy-500"
  }`;

  return (
    <div className="relative z-20 mx-auto max-w-6xl px-4 md:-mb-24 md:-mt-24">
      <div role="tablist" className="flex overflow-hidden rounded-t-2xl">
        <button role="tab" aria-selected={tab === "book"} onClick={() => setTab("book")} className={tabCls("book")}>Book appointment</button>
        <button role="tab" aria-selected={tab === "find"} onClick={() => setTab("find")} className={tabCls("find")}>Find a doctor</button>
      </div>

      <div className="rounded-b-2xl rounded-tr-2xl bg-navy-700 p-6 shadow-2xl ring-1 ring-white/10">
        {tab === "book" ? (
          <form action="/appointments/new" className="grid items-end gap-4 md:grid-cols-4">
            <div>
              <label htmlFor="b-type" className={label}>I need</label>
              <select id="b-type" name="type" className={field}>
                <option value="DOCTOR">A doctor appointment</option>
                <option value="TEST">A test</option>
                <option value="TREATMENT">A treatment</option>
              </select>
            </div>
            <div>
              <label htmlFor="b-dept" className={label}>Department</label>
              <select id="b-dept" name="department" className={field}>
                <option value="">Any department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="b-date" className={label}>Preferred date</label>
              <input id="b-date" name="date" type="date" className={field} />
            </div>
            <button className="rounded-full bg-lilac-200 px-5 py-3 font-semibold text-navy-900 transition hover:bg-white">Continue</button>
          </form>
        ) : (
          <form action="/doctors" className="grid items-end gap-4 md:grid-cols-3">
            <div>
              <label htmlFor="f-dept" className={label}>Department</label>
              <select id="f-dept" name="department" className={field}>
                <option value="">All departments</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="f-q" className={label}>Doctor name or condition</label>
              <input id="f-q" name="q" placeholder="e.g. Dr. Sharma, knee pain" className={field} />
            </div>
            <button className="rounded-full bg-lilac-200 px-5 py-3 font-semibold text-navy-900 transition hover:bg-white">Search doctors</button>
          </form>
        )}
      </div>
    </div>
  );
}