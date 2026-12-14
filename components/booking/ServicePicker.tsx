"use client";
import { useEffect, useRef, useState } from "react";
import { Check, Search, X } from "@/components/icons";
import type { Dept, ServiceItem, ServiceKind } from "@/lib/data";
import { searchServices } from "./serviceActions";

const LETTERS = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const LABEL: Record<ServiceKind, string> = { TEST: "tests", TREATMENT: "treatments", PACKAGE: "packages", CONSULTATION: "consultations" };
const PAGE = 20;

function Mark({ text, q }: { text: string; q: string }) {
  const terms = q.trim().split(/\s+/).filter(Boolean).map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  if (!terms.length) return <>{text}</>;
  return <>{text.split(new RegExp(`(${terms.join("|")})`, "ig")).map((part, i) => (i % 2 ? <mark key={i} className="rounded bg-lilac-200 px-0.5 text-navy-900">{part}</mark> : part))}</>;
}

// A picker that stays fast with thousands of items: it searches on the server and shows 20 results at a time.
//   <ServicePicker type="TEST" selected={picked} onChange={setPicked} multiple departments={departments} />
export default function ServicePicker({ type, selected, onChange, multiple = false, departments = [], tone = "light" }: {
  type: ServiceKind; selected: ServiceItem[]; onChange: (next: ServiceItem[]) => void; multiple?: boolean; departments?: Dept[];
  /** "dark" for navy backgrounds such as the booking wizard */ tone?: "light" | "dark";
}) {
  const dark = tone === "dark";
  const [q, setQ] = useState("");
  const [debounced, setDebounced] = useState("");
  const [letter, setLetter] = useState("");
  const [dept, setDept] = useState("");
  const [items, setItems] = useState<ServiceItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [more, setMore] = useState(false);
  const seq = useRef(0); // ignores answers that arrive after a newer search started

  useEffect(() => {
    const t = setTimeout(() => setDebounced(q), 250);
    return () => clearTimeout(t);
  }, [q]);

  // Any change to the search or filters starts again from page 1
  useEffect(() => {
    const my = ++seq.current;
    setLoading(true);
    searchServices({ q: debounced, type, letter: letter || undefined, departmentId: dept || undefined, page: 0, size: PAGE })
      .then(r => { if (my === seq.current) { setItems(r.items); setTotal(r.total); setPage(0); } })
      .catch(() => { if (my === seq.current) { setItems([]); setTotal(0); } })
      .finally(() => { if (my === seq.current) setLoading(false); });
  }, [debounced, type, letter, dept]);

  async function loadMore() {
    const my = seq.current;
    const next = page + 1;
    setMore(true);
    try {
      const r = await searchServices({ q: debounced, type, letter: letter || undefined, departmentId: dept || undefined, page: next, size: PAGE });
      if (my === seq.current) { setItems(p => [...p, ...r.items]); setPage(next); setTotal(r.total); }
    } finally { setMore(false); }
  }

  const isSel = (s: ServiceItem) => selected.some(x => String(x.id) === String(s.id));
  const toggle = (s: ServiceItem) => onChange(isSel(s) ? selected.filter(x => String(x.id) !== String(s.id)) : multiple ? [...selected, s] : [s]);
  const label = LABEL[type];

  return (
    <div>
      {selected.length > 0 && (
        <ul className="mb-4 flex flex-wrap gap-2" aria-label="Selected">
          {selected.map(s => (
            <li key={s.id}>
              <button type="button" onClick={() => toggle(s)} aria-label={`Remove ${s.name}`}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ${dark ? "bg-lilac-500 text-navy-900 hover:bg-lilac-200" : "bg-navy-700 text-white hover:bg-navy-900"}`}>{s.name}<X size={14} aria-hidden="true" /></button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <label className="relative block flex-1">
          <span className="sr-only">Search {label}</span>
          <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-navy-700/60"><Search size={20} aria-hidden="true" /></span>
          <input type="search" value={q} onChange={e => { setQ(e.target.value); setLetter(""); }} placeholder={`Search ${label}`} aria-controls="service-results"
            className="w-full rounded-full border border-navy-700/20 bg-white py-3 pl-12 pr-5 text-ink placeholder:text-ink/50 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200" />
        </label>
        {departments.length > 0 && (
          <label className="block sm:w-56">
            <span className="sr-only">Department</span>
            <select value={dept} onChange={e => setDept(e.target.value)} className="w-full rounded-full border border-navy-700/20 bg-white px-5 py-3 text-ink outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200">
              <option value="" className="bg-white text-ink">All departments</option>
              {departments.map(d => <option key={d.id} value={String(d.id)} className="bg-white text-ink">{d.name}</option>)}
            </select>
          </label>
        )}
      </div>

      <div className="mt-3 flex gap-1 overflow-x-auto pb-1" role="group" aria-label="Jump to a first letter">
        {LETTERS.map(l => (
          <button key={l} type="button" aria-pressed={letter === l} onClick={() => { setLetter(letter === l ? "" : l); setQ(""); }}
            className={`h-9 min-w-9 shrink-0 rounded-full px-2 text-sm font-semibold transition-colors ${letter === l ? (dark ? "bg-lilac-500 text-navy-900" : "bg-navy-700 text-white") : dark ? "text-white hover:bg-white/10" : "text-navy-700 hover:bg-lilac-50"}`}>{l}</button>
        ))}
      </div>

      <p className={`mt-3 text-sm ${dark ? "text-white/70" : "text-ink/65"}`} aria-live="polite">{loading ? "Searching…" : `${total.toLocaleString("en-IN")} ${label}${debounced || letter || dept ? " found" : ""}`}</p>

      <ul id="service-results" role="listbox" aria-multiselectable={multiple} aria-busy={loading}
        className={`mt-2 max-h-[26rem] divide-y divide-navy-700/10 overflow-y-auto rounded-2xl bg-white ring-1 ring-navy-700/10 transition-opacity ${loading ? "opacity-60" : ""}`}>
        {items.map(s => {
          const sel = isSel(s);
          return (
            <li key={s.id} role="presentation">
              <button type="button" role="option" aria-selected={sel} onClick={() => toggle(s)}
                className={`flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-lilac-50 ${sel ? "bg-lilac-50" : ""}`}>
                <span className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${sel ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/30"}`}>{sel && <Check size={14} aria-hidden="true" />}</span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold text-navy-700"><Mark text={s.name} q={debounced} /></span>
                  {s.description && <span className="mt-0.5 line-clamp-1 block text-sm text-ink/65">{s.description}</span>}
                </span>
                {s.price != null && <span className="shrink-0 text-sm font-bold text-navy-700">₹{s.price.toLocaleString("en-IN")}</span>}
              </button>
            </li>
          );
        })}
        {!loading && items.length === 0 && (
          <li role="presentation" className="px-4 py-8 text-center text-ink/70">Nothing matches that. Try another word, or call us and we will help.</li>
        )}
      </ul>

      {items.length < total && (
        <button type="button" onClick={loadMore} disabled={more}
          className={`mt-3 w-full rounded-full border py-2.5 text-sm font-semibold transition-colors disabled:opacity-60 ${dark ? "border-white/30 text-white hover:border-lilac-500" : "border-navy-700/30 text-navy-700 hover:border-navy-700"}`}>
          {more ? "Loading…" : `Show more (${(total - items.length).toLocaleString("en-IN")} left)`}
        </button>
      )}
    </div>
  );
}
