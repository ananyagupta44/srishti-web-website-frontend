"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ClipboardList, Download, FileText, FlaskConical, FolderOpen, Lock, Pill, Receipt, Scan, Search, X, type LucideIcon } from "lucide-react";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { downloadDocument, humanise, loadDocuments, type DocCategory, type PatientDocument } from "@/lib/documents";
import { fmtDay, fmtWeekday } from "@/lib/format";

const CAT: Record<DocCategory, { label: string; icon: LucideIcon }> = {
  LAB: { label: "Report", icon: FlaskConical },
  IMAGING: { label: "Imaging", icon: Scan },
  PRESCRIPTION: { label: "Prescription", icon: Pill },
  DISCHARGE: { label: "Discharge summary", icon: ClipboardList },
  BILL: { label: "Bill", icon: Receipt },
  OTHER: { label: "Document", icon: FileText },
};

const ymd = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const dayKey = (iso: string) => { const d = new Date(iso); return isNaN(+d) ? "" : ymd.format(d); };
const monthName = (key: string) => (key ? new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-GB", { timeZone: "UTC", month: "long" }) : "Undated");
const typeLabel = (d: PatientDocument) => (d.category === "OTHER" && d.rawType.toUpperCase() !== "OTHER" ? humanise(d.rawType) : CAT[d.category].label);
const fileKind = (d: PatientDocument) => {
  const m = d.mime ?? "";
  if (m.includes("pdf")) return "PDF";
  if (m.includes("png")) return "PNG";
  if (m.includes("jpeg") || m.includes("jpg")) return "JPG";
  const e = d.fileName?.split(".").pop();
  return e && e.length <= 4 ? e.toUpperCase() : "";
};
const fmtSize = (b?: number) => (!b ? "" : b < 1_048_576 ? `${Math.max(1, Math.round(b / 1024))} KB` : `${(b / 1_048_576).toFixed(1)} MB`);

export default function DocumentsView() {
  const { user } = useAuth();
  const uid = user?.id;
  const [docs, setDocs] = useState<PatientDocument[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [filter, setFilter] = useState<"ALL" | DocCategory>("ALL");
  const [q, setQ] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [rowError, setRowError] = useState<Record<string, string>>({});

  useEffect(() => {
    if (uid == null) return;
    let off = false;
    setDocs(null); setError("");
    loadDocuments(uid)
      .then(r => { if (!off) setDocs(r); })
      .catch(() => { if (!off) setError("We could not load your reports."); });
    return () => { off = true; };
  }, [uid, attempt]);

  const counts = useMemo(() => {
    const m = new Map<DocCategory, number>();
    docs?.forEach(d => m.set(d.category, (m.get(d.category) ?? 0) + 1));
    return m;
  }, [docs]);

  const groups = useMemo(() => {
    if (!docs) return [];
    const term = q.trim().toLowerCase();
    const shown = docs
      .filter(d => (filter === "ALL" || d.category === filter) &&
        (!term || [d.title, typeLabel(d), d.uploadedBy].some(v => v?.toLowerCase().includes(term))))
      .sort((a, b) => (dayKey(b.createdAt) || "0").localeCompare(dayKey(a.createdAt) || "0") || b.createdAt.localeCompare(a.createdAt));
    const m = new Map<string, PatientDocument[]>();
    for (const d of shown) {
      const k = dayKey(d.createdAt).slice(0, 7);
      if (!m.has(k)) m.set(k, []);
      m.get(k)!.push(d);
    }
    return [...m.entries()].map(([key, items]) => ({ key, items }));
  }, [docs, filter, q]);
  const shownCount = groups.reduce((n, g) => n + g.items.length, 0);
  const newCount = docs ? docs.filter(d => Date.now() - new Date(d.createdAt).getTime() < 7 * 86_400_000).length : 0;

  async function download(d: PatientDocument) {
    const id = String(d.id);
    setBusyId(id); setRowError(e => ({ ...e, [id]: "" }));
    try { await downloadDocument(d); }
    catch (e) { setRowError(r => ({ ...r, [id]: e instanceof ApiError ? e.message : "The download failed. Please try again." })); }
    finally { setBusyId(null); }
  }

  const chip = (on: boolean) =>
    `rounded-full border px-4 py-1.5 text-sm transition-colors ${on ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/25 text-navy-700 hover:border-navy-700"}`;

  return (
    <>
      <p className="text-xs uppercase tracking-[0.25em] text-lilac-600">Your records</p>
      <h1 className="mt-3 font-display text-5xl leading-[1.05] text-navy-700 md:text-6xl">My <em className="text-lilac-600">reports</em>.</h1>
      <p className="mt-4 flex items-center gap-2 text-ink/65"><Lock size={16} strokeWidth={1.5} aria-hidden="true" className="shrink-0" /> Private to you. Only you and your care team can open these files.</p>

      {error ? (
        <div role="alert" className="mt-10 border-y border-navy-700/20 py-12 text-center">
          <p className="font-display text-3xl text-navy-700">{error}</p>
          <button onClick={() => setAttempt(n => n + 1)} className="mt-5 rounded-full border border-navy-700 px-7 py-2.5 text-navy-700 transition-colors hover:bg-navy-700 hover:text-white">Try again</button>
        </div>
      ) : !docs ? (
        <div role="status" aria-label="Loading reports" className="mt-10 border-t border-navy-700/25">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 animate-pulse border-b border-navy-700/10 bg-white/60" />)}
        </div>
      ) : docs.length === 0 ? (
        <div className="mt-10 border-y border-navy-700/20 py-16 text-center">
          <FolderOpen size={40} strokeWidth={1.25} aria-hidden="true" className="mx-auto text-lilac-600" />
          <p className="mt-4 font-display text-4xl text-navy-700">No reports <em className="text-lilac-600">yet</em></p>
          <p className="mx-auto mt-3 max-w-md text-ink/65">When your report is ready, the hospital adds it here and you can download it. You do not need to come back to collect it.</p>
          <Link href="/services" className="mt-6 inline-block rounded-full border border-navy-700 px-8 py-3 text-navy-700 transition-colors hover:bg-navy-700 hover:text-white">Book a test</Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink/60">
            {docs.length} {docs.length === 1 ? "report" : "reports"}{newCount > 0 && <> · <span className="text-lilac-600">{newCount} new this week</span></>}
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4">
            <div role="group" aria-label="Filter by type" className="flex flex-wrap gap-2">
              <button onClick={() => setFilter("ALL")} aria-pressed={filter === "ALL"} className={chip(filter === "ALL")}>All</button>
              {(Object.keys(CAT) as DocCategory[]).filter(c => counts.has(c)).map(c => (
                <button key={c} onClick={() => setFilter(c)} aria-pressed={filter === c} className={chip(filter === c)}>{CAT[c].label}</button>
              ))}
            </div>
            <label className="relative ml-auto block w-full sm:w-64">
              <span className="sr-only">Search reports</span>
              <Search size={18} strokeWidth={1.5} aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-navy-700/60" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search reports"
                className="w-full border-b border-navy-700/30 bg-transparent py-2 pl-7 pr-7 outline-none transition-colors focus:border-lilac-600" />
              {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-navy-700"><X size={16} aria-hidden="true" /></button>}
            </label>
          </div>

          {shownCount === 0 ? (
            <div className="mt-10 border-y border-navy-700/20 py-12 text-center">
              <p className="font-display text-3xl text-navy-700">No reports match</p>
              <button onClick={() => { setQ(""); setFilter("ALL"); }} className="mt-4 text-navy-700 underline underline-offset-4 hover:text-lilac-600">Clear filters</button>
            </div>
          ) : (
            <div className="mt-10 space-y-12">
              {groups.map(g => (
                <section key={g.key || "none"} aria-label={`${monthName(g.key)} ${g.key.slice(0, 4)}`} className="grid gap-y-4 md:grid-cols-[170px_minmax(0,1fr)] md:gap-x-8">
                  <h2 className="md:sticky md:top-36 md:h-fit">
                    <span className="block font-display text-4xl italic leading-none text-navy-700">{monthName(g.key)}</span>
                    <span className="mt-1 block text-xs uppercase tracking-[0.2em] text-ink/50">{g.key.slice(0, 4)}</span>
                  </h2>
                  <ul className="border-t border-navy-700/30">
                    {g.items.map(d => {
                      const id = String(d.id);
                      const c = CAT[d.category];
                      const key = dayKey(d.createdAt);
                      const isNew = Date.now() - new Date(d.createdAt).getTime() < 7 * 86_400_000;
                      const meta = [key ? `${fmtDay(key)} ${key.slice(0, 4)}` : "Date unknown", [fileKind(d), fmtSize(d.size)].filter(Boolean).join(" "), d.uploadedBy].filter(Boolean).join("  ·  ");
                      return (
                        <li key={id} className="border-b border-navy-700/15 transition-colors hover:bg-white/70">
                          <div className="grid grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-4 px-1 py-6 sm:gap-6 sm:px-3">
                            <div aria-hidden="true" className="text-center">
                              <p className="font-display text-5xl leading-none text-navy-700/80">{key ? Number(key.slice(8)) : "—"}</p>
                              {key && <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-ink/50">{fmtWeekday(key)}</p>}
                            </div>
                            <div className="min-w-0">
                              <p className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-lilac-600">
                                <c.icon size={14} strokeWidth={1.5} aria-hidden="true" /> {typeLabel(d)}
                                {isNew && <span className="inline-flex items-center gap-1.5 normal-case tracking-normal italic"><span className="h-1.5 w-1.5 rounded-full bg-lilac-500" aria-hidden="true" />new</span>}
                              </p>
                              <h3 className="mt-1 font-display text-2xl leading-snug text-navy-700 md:text-3xl">{d.title}</h3>
                              <p className="mt-1 text-sm text-ink/60">{meta}</p>
                            </div>
                            <button onClick={() => download(d)} disabled={busyId === id} aria-label={`Download ${d.title}`}
                              className="inline-flex items-center gap-2 rounded-full border border-navy-700 px-4 py-2.5 text-sm text-navy-700 transition-colors hover:bg-navy-700 hover:text-white disabled:opacity-60 sm:px-6">
                              <Download size={16} strokeWidth={1.5} aria-hidden="true" />
                              <span className="hidden sm:inline">{busyId === id ? "Downloading…" : "Download"}</span>
                            </button>
                          </div>
                          {rowError[id] && <p role="alert" className="px-3 pb-4 text-sm text-red-700">{rowError[id]}</p>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}