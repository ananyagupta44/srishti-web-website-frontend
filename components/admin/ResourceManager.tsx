"use client";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Plus, Search, X } from "lucide-react";
import { api, ApiError, listOf } from "@/lib/api";
import type { Option } from "@/lib/admin";
import Chip from "./Chip";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type FieldType = "text" | "textarea" | "number" | "select" | "email" | "tel" | "checkbox" | "time" | "date";
export interface Field { key: string; label: string; type?: FieldType; options?: Option[]; required?: boolean; hint?: string; placeholder?: string; createOnly?: boolean; editOnly?: boolean }
export interface Column<T> { label: string; cell: (row: T) => ReactNode; className?: string }
export interface RowAction<T> { label: string; run: (row: T) => Promise<unknown>; done: string; show?: (row: T) => boolean; confirm?: string; danger?: boolean }

export interface Config<T> {
  title: string; subtitle?: string; noun: string; empty?: string; toolbar?: ReactNode;
  listPath: string; idOf: (row: T) => string | number; normalise?: (raw: any) => T;
  sort?: (a: T, b: T) => number; searchText?: (row: T) => string;
  columns: Column<T>[];
  fields?: Field[]; editTitle?: string; details?: (row: T) => ReactNode;
  extraFields?: (row: T | null) => ReactNode;
  prepare?: (v: Record<string, string>, form: FormData) => Promise<Record<string, string>>;
  toForm?: (row: T | null) => Record<string, string>;
  createPath?: string; toCreate?: (v: Record<string, string>) => unknown;
  updatePath?: (row: T) => string; updateMethod?: "PUT" | "PATCH"; toUpdate?: (v: Record<string, string>, row: T) => unknown;
  afterSave?: (v: Record<string, string>, saved: unknown, row: T | null) => Promise<void>;
  deletePath?: (row: T) => string;
  isActive?: (row: T) => boolean; toggle?: (row: T, active: boolean) => { path: string; method?: string };
  actions?: RowAction<T>[];
}

function FieldInput({ f, value, error, onChange }: { f: Field; value: string; error?: string; onChange: (v: string) => void }) {
  const id = useId();
  const base = `w-full rounded-xl border bg-white px-4 py-2.5 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200 ${error ? "border-red-600" : "border-navy-700/25"}`;
  if (f.type === "checkbox") {
    return (
      <label className="flex items-center gap-3 sm:col-span-2">
        <input type="checkbox" checked={value === "true"} onChange={e => onChange(String(e.target.checked))} className="h-4 w-4 accent-navy-700" />
        <span className="text-sm text-navy-700">{f.label}</span>
      </label>
    );
  }
  return (
    <div className={f.type === "textarea" ? "sm:col-span-2" : ""}>
      <label htmlFor={id} className="mb-1 block text-sm text-navy-700">{f.label}{f.required && <span className="text-red-700"> *</span>}</label>
      {f.type === "textarea" ? (
        <textarea id={id} rows={4} value={value} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} className={base} />
      ) : f.type === "select" ? (
        <select id={id} value={value} onChange={e => onChange(e.target.value)} className={base}>
          {!f.required && <option value="">None</option>}
          {f.required && !value && <option value="">Choose…</option>}
          {(f.options ?? []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      ) : (
        <input id={id} type={f.type ?? "text"} value={value} onChange={e => onChange(e.target.value)} placeholder={f.placeholder} step={f.type === "number" ? "any" : undefined} className={base} />
      )}
      {f.hint && <p className="mt-1 text-xs text-ink/55">{f.hint}</p>}
      {error && <p role="alert" className="mt-1 text-xs text-red-700">{error}</p>}
    </div>
  );
}

export default function ResourceManager<T>({ cfg }: { cfg: Config<T> }) {
  const [rows, setRows] = useState<T[] | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);
  const [form, setForm] = useState<{ row: T | null } | null>(null);
  const [values, setValues] = useState<Record<string, string>>({});
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<{ text: string; label: string; yes: () => void } | null>(null);
  const reload = () => setAttempt(n => n + 1);

  useEffect(() => {
    let off = false;
    setRows(null); setError("");
    api<unknown>(cfg.listPath)
      .then(r => { if (!off) setRows(listOf<any>(r).map(cfg.normalise ?? ((x: any) => x as T))); })
      .catch(e => { if (!off) setError(e instanceof ApiError && e.status === 403 ? "Your account does not have permission to see this." : "We could not load this list."); });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.listPath, attempt]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = (rows ?? []).filter(r => !t || (cfg.searchText ? cfg.searchText(r) : JSON.stringify(r)).toLowerCase().includes(t));
    return cfg.sort ? list.sort(cfg.sort) : list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, q]);

  function openForm(row: T | null) {
    setValues(cfg.toForm ? cfg.toForm(row) : {}); setErrs({}); setFormError(""); setForm({ row });
  }
  const visible = (cfg.fields ?? []).filter(f => (!f.createOnly || !form?.row) && (!f.editOnly || !!form?.row));

  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form) return;
    const missing: Record<string, string> = {};
    for (const f of visible) if (f.required && f.type !== "checkbox" && !(values[f.key] ?? "").trim()) missing[f.key] = "Required";
    setErrs(missing);
    if (Object.keys(missing).length) return;

    setSaving(true); setFormError("");
    try {
      const editing = form.row;
      const prepared = cfg.prepare ? await cfg.prepare(values, new FormData(e.currentTarget)) : values;
      const saved = editing
        ? await api(cfg.updatePath!(editing), { method: cfg.updateMethod ?? "PUT", body: JSON.stringify(cfg.toUpdate ? cfg.toUpdate(prepared, editing) : prepared) })
        : await api(cfg.createPath!, { method: "POST", body: JSON.stringify(cfg.toCreate ? cfg.toCreate(prepared) : prepared) });
      if (cfg.afterSave) await cfg.afterSave(prepared, saved, editing);
      setForm(null); setNotice({ ok: true, text: editing ? "Changes saved." : `${cfg.noun[0].toUpperCase()}${cfg.noun.slice(1)} added.` }); reload();
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(err.fields);
      setFormError(err instanceof ApiError ? (err.status === 403 ? "Your account does not have permission to do this." : err.message) : "We could not save. Please try again.");
    } finally { setSaving(false); }
  }

  async function run(id: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(id); setNotice(null);
    try { await fn(); setNotice({ ok: true, text: ok }); reload(); }
    catch (err) { setNotice({ ok: false, text: err instanceof ApiError ? (err.status === 403 ? "Your account does not have permission to do that." : err.message) : "That did not work. Please try again." }); }
    finally { setBusy(null); setConfirm(null); }
  }

  const link = "text-sm text-navy-700 underline-offset-4 hover:underline disabled:opacity-50";

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-4xl leading-tight text-navy-700 md:text-5xl">{cfg.title}</h1>
          {cfg.subtitle && <p className="mt-1 text-ink/65">{cfg.subtitle}</p>}
        </div>
        {cfg.createPath && (
          <button onClick={() => openForm(null)} className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-2.5 text-white transition-colors hover:bg-navy-900">
            <Plus size={18} aria-hidden="true" /> Add {cfg.noun}
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-4">
        {cfg.toolbar}
        <label className="relative ml-auto block w-full sm:w-64">
          <span className="sr-only">Search</span>
          <Search size={16} strokeWidth={1.5} aria-hidden="true" className="absolute left-0 top-1/2 -translate-y-1/2 text-navy-700/60" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search"
            className="w-full border-b border-navy-700/30 bg-transparent py-2 pl-6 pr-6 outline-none transition-colors focus:border-lilac-600" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-navy-700"><X size={14} aria-hidden="true" /></button>}
        </label>
      </div>

      {notice && (
        <p role={notice.ok ? "status" : "alert"} className={`mt-5 flex items-center justify-between gap-4 rounded-xl px-5 py-3 text-sm ${notice.ok ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-800"}`}>
          {notice.text}<button onClick={() => setNotice(null)} className="underline">Dismiss</button>
        </p>
      )}

      <div className="mt-6">
        {error ? (
          <div role="alert" className="rounded-2xl bg-white p-10 text-center ring-1 ring-navy-700/10">
            <p className="font-display text-3xl text-navy-700">{error}</p>
            <button onClick={reload} className="mt-4 rounded-full border border-navy-700 px-6 py-2 text-navy-700 hover:bg-navy-700 hover:text-white">Try again</button>
          </div>
        ) : !rows ? (
          <div role="status" aria-label="Loading" className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-xl bg-white" />)}</div>
        ) : shown.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center text-ink/65 ring-1 ring-navy-700/10">{q ? "Nothing matches your search." : cfg.empty ?? `No ${cfg.noun}s yet.`}</div>
        ) : (
          <div className="overflow-x-auto rounded-2xl bg-white ring-1 ring-navy-700/10">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead>
                <tr className="border-b border-navy-700/15 text-xs uppercase tracking-[0.14em] text-ink/55">
                  {cfg.columns.map(c => <th key={c.label} scope="col" className="px-5 py-4 font-normal">{c.label}</th>)}
                  {cfg.isActive && <th scope="col" className="px-5 py-4 font-normal">Status</th>}
                  <th scope="col" className="px-5 py-4 text-right font-normal"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.map(r => {
                  const id = String(cfg.idOf(r));
                  const active = cfg.isActive?.(r);
                  const working = busy === id;
                  return (
                    <tr key={id} className="border-b border-navy-700/10 last:border-0 hover:bg-lilac-50/60">
                      {cfg.columns.map(c => <td key={c.label} className={`px-5 py-4 align-top ${c.className ?? ""}`}>{c.cell(r)}</td>)}
                      {cfg.isActive && <td className="px-5 py-4 align-top"><Chip tone={active ? "good" : "muted"}>{active ? "Active" : "Hidden"}</Chip></td>}
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-wrap justify-end gap-x-4 gap-y-1">
                          {cfg.fields && cfg.updatePath && <button onClick={() => openForm(r)} className={link}>{cfg.editTitle ? "Update" : "Edit"}</button>}
                          {(cfg.actions ?? []).filter(a => !a.show || a.show(r)).map(a => (
                            <button key={a.label} disabled={working} className={`${link} ${a.danger ? "!text-red-700" : ""}`}
                              onClick={() => a.confirm ? setConfirm({ text: a.confirm, label: a.label, yes: () => run(id, () => a.run(r), a.done) }) : run(id, () => a.run(r), a.done)}>{a.label}</button>
                          ))}
                          {cfg.toggle && <button disabled={working} className={link}
                            onClick={() => { const t = cfg.toggle!(r, !active); run(id, () => api(t.path, { method: t.method ?? "PATCH" }), active ? "Hidden from the website." : "Now showing on the website."); }}>{active ? "Hide" : "Show"}</button>}
                          {cfg.deletePath && <button disabled={working} className={`${link} !text-red-700`}
                            onClick={() => setConfirm({ text: `Delete this ${cfg.noun}? This cannot be undone.`, label: "Delete", yes: () => run(id, () => api(cfg.deletePath!(r), { method: "DELETE" }), "Deleted.") })}>Delete</button>}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-navy-900/60 p-4 sm:items-center" onKeyDown={e => e.key === "Escape" && setForm(null)}>
          <form onSubmit={save} noValidate role="dialog" aria-modal="true" aria-label={form.row ? (cfg.editTitle ?? `Edit ${cfg.noun}`) : `Add ${cfg.noun}`}
            className="my-8 w-full max-w-2xl rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-3xl text-navy-700">{form.row ? (cfg.editTitle ?? `Edit ${cfg.noun}`) : `Add ${cfg.noun}`}</h2>
              <button type="button" onClick={() => setForm(null)} aria-label="Close" className="rounded-full p-2 text-navy-700 hover:bg-lilac-50"><X size={20} aria-hidden="true" /></button>
            </div>
            {cfg.details && form.row && <div className="mt-5 rounded-xl bg-lilac-50 p-4 text-sm text-ink/80">{cfg.details(form.row)}</div>}
            <fieldset disabled={saving} className="mt-6 grid min-w-0 gap-x-4 gap-y-4 sm:grid-cols-2">
              {visible.map(f => <FieldInput key={f.key} f={f} value={values[f.key] ?? ""} error={errs[f.key]} onChange={v => setValues(s => ({ ...s, [f.key]: v }))} />)}
              {cfg.extraFields?.(form.row)}
            </fieldset>
            {formError && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
            <div className="mt-7 flex justify-end gap-3">
              <button type="button" onClick={() => setForm(null)} className="rounded-full border border-navy-700 px-6 py-2.5 text-navy-700 hover:bg-navy-700 hover:text-white">Cancel</button>
              <button disabled={saving} className="rounded-full bg-navy-700 px-8 py-2.5 text-white hover:bg-navy-900 disabled:opacity-60">{saving ? "Saving…" : "Save"}</button>
            </div>
          </form>
        </div>
      )}

      {confirm && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-navy-900/60 p-4" onKeyDown={e => e.key === "Escape" && setConfirm(null)}>
          <div role="alertdialog" aria-modal="true" className="w-full max-w-md rounded-3xl bg-white p-7 shadow-2xl">
            <p className="text-lg text-navy-700">{confirm.text}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setConfirm(null)} className="rounded-full border border-navy-700 px-6 py-2 text-navy-700 hover:bg-navy-700 hover:text-white">Keep it</button>
              <button autoFocus onClick={confirm.yes} className="rounded-full bg-red-700 px-6 py-2 text-white hover:bg-red-800">{confirm.label}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}