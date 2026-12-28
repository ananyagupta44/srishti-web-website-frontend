"use client";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Plus, Search, X } from "lucide-react";
import { api, ApiError, listOf } from "@/lib/api";
import type { Option } from "@/lib/admin";
import { useAuth } from "@/lib/auth";
import Chip from "./Chip";

/* eslint-disable @typescript-eslint/no-explicit-any */
export type FieldType = "text" | "textarea" | "number" | "select" | "email" | "tel" | "checkbox" | "time" | "date";
export interface Field { key: string; label: string; type?: FieldType; options?: Option[]; required?: boolean; hint?: string; placeholder?: string; createOnly?: boolean; editOnly?: boolean }
export interface Column<T> { label: string; cell: (row: T) => ReactNode; className?: string }
export interface RowAction<T> { label: string; run: (row: T) => Promise<unknown>; done: string; show?: (row: T) => boolean; confirm?: string; danger?: boolean }

export interface Config<T> {
  title: string; subtitle?: string; noun: string; empty?: string; toolbar?: ReactNode;
  pageFilterHint?: string;
  listPath: string; idOf: (row: T) => string | number; normalise?: (raw: any) => T;
  sort?: (a: T, b: T) => number; searchText?: (row: T) => string;
  columns: Column<T>[];
  filter?: (row: T) => boolean;
  detailPath?: (row: T) => string;
  view?: (row: T, saved: (message: string) => void) => ReactNode;
  loadBeforeEdit?: boolean;
  adminDelete?: boolean;
  canEdit?: (row: T) => boolean;
  editFields?: (row: T) => Field[];
  fields?: Field[]; editTitle?: string; details?: (row: T) => ReactNode;
  extraFields?: (row: T | null) => ReactNode;
  prepare?: (v: Record<string, string>, form: FormData) => Promise<Record<string, string>>;
  toForm?: (row: T | null) => Record<string, string>;
  createPath?: string; toCreate?: (v: Record<string, string>, form: FormData) => unknown;
  updatePath?: (row: T) => string; updateMethod?: "PUT" | "PATCH"; toUpdate?: (v: Record<string, string>, row: T, form: FormData) => unknown;
  afterSave?: (v: Record<string, string>, saved: unknown, row: T | null, form: FormData) => Promise<void>;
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
  const { user } = useAuth();
  const [page, setPage] = useState(0);
  const [result, setResult] = useState<{ path: string; attempt: number; pages: number; rows: T[]; error?: string }>();
  const [record, setRecord] = useState<T | null>(null);
  const detailPath = cfg.detailPath ?? cfg.updatePath;
  const path = page ? cfg.listPath + (cfg.listPath.includes("?") ? "&" : "?") + "page=" + page : cfg.listPath;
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

  const current = result?.path === path && result.attempt === attempt ? result : undefined;
  const { rows, error, pages = 1 } = current ?? {};
  useEffect(() => {
    let off = false;
    api<{ totalPages?: number; page?: { totalPages?: number } }>(path)
      .then(r => {
        if (off) return;
        const pages = r?.totalPages ?? r?.page?.totalPages ?? 1;
        if (page > 0 && page >= pages) { setPage(Math.max(0, pages - 1)); return; }
        const rows = listOf<any>(r).map(cfg.normalise ?? ((x: any) => x as T));
        setResult({ path, attempt, pages, rows });
      })
      .catch(e => {
        if (!off) setResult({ path, attempt, pages: 1, rows: [], error: e instanceof ApiError && e.status === 403
          ? "Your account does not have permission to see this." : "We could not load this list." });
      });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, page, attempt]);

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    const list = (rows ?? []).filter(r => !cfg.filter || cfg.filter(r)).filter(r => !t || (cfg.searchText ? cfg.searchText(r) : JSON.stringify(r)).toLowerCase().includes(t));
    return cfg.sort ? list.sort(cfg.sort) : list;
  }, [rows, q, cfg]);

  async function inspect(row: T, edit = false) {
    if (!detailPath || busy) return;
    setBusy(String(cfg.idOf(row)));
    setNotice(null);
    try {
      const raw = await api<T>(detailPath(row));
      if (!raw) throw new Error();
      const item = cfg.normalise ? cfg.normalise(raw) : raw;
      if (edit) openForm(item);
      else setRecord(item);
    } catch (e) {
      setNotice({ ok: false, text: e instanceof ApiError ? e.message : "Could not open the record." });
    } finally { setBusy(null); }
  }

  function openForm(row: T | null) {
    setValues(cfg.toForm ? cfg.toForm(row) : {}); setErrs({}); setFormError(""); setForm({ row });
  }
  const visible = (form?.row && cfg.editFields ? cfg.editFields(form.row) : cfg.fields ?? []).filter(f => (!f.createOnly || !form?.row) && (!f.editOnly || !!form?.row));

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
      const formData = new FormData(e.currentTarget);
      const prepared = cfg.prepare ? await cfg.prepare(values, formData) : values;
      const payload = editing
        ? cfg.toUpdate?.(prepared, editing, formData) ?? prepared
        : cfg.toCreate?.(prepared, formData) ?? prepared;
      const body = payload instanceof FormData ? payload : JSON.stringify(payload);
      const saved = editing
        ? await api(cfg.updatePath!(editing), { method: cfg.updateMethod ?? "PUT", body })
        : await api(cfg.createPath!, { method: "POST", body });
      if (cfg.afterSave) {
        try {
          await cfg.afterSave(prepared, saved, editing, formData);
        } catch (cause) {
          // The primary save already succeeded. Never retry it as a second create.
          setForm(null);
          setNotice({ ok: false, text: cause instanceof Error ? cause.message : "Record saved. The additional upload failed." });
          reload();
          return;
        }
      }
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
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={pages > 1 ? "Search this page" : "Search"}
            className="w-full border-b border-navy-700/30 bg-transparent py-2 pl-6 pr-6 outline-none transition-colors focus:border-lilac-600" />
          {q && <button onClick={() => setQ("")} aria-label="Clear search" className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-navy-700"><X size={14} aria-hidden="true" /></button>}
        </label>
      </div>

      {pages > 1 && cfg.pageFilterHint && <p className="mt-2 text-sm text-ink/70">{cfg.pageFilterHint}</p>}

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
                      {cfg.columns.map(c => <td key={c.label} data-label={c.label} className={`px-5 py-4 align-top ${c.className ?? ""}`}>{c.cell(r)}</td>)}
                      {cfg.isActive && <td className="px-5 py-4 align-top"><Chip tone={active ? "good" : "muted"}>{active ? "Active" : "Inactive"}</Chip></td>}
                      <td className="px-5 py-4 align-top">
                        <div className="flex flex-wrap justify-end gap-x-4 gap-y-1">
                          {detailPath && <button disabled={busy !== null} onClick={() => inspect(r)} className={link}>View</button>}
                          {cfg.fields && cfg.updatePath && (!cfg.canEdit || cfg.canEdit(r)) && <button disabled={busy !== null} onClick={() => cfg.loadBeforeEdit ? inspect(r, true) : openForm(r)} className={link}>{cfg.editTitle ? "Update" : "Edit"}</button>}
                          {(cfg.actions ?? []).filter(a => !a.show || a.show(r)).map(a => (
                            <button key={a.label} disabled={working} className={`${link} ${a.danger ? "!text-red-700" : ""}`}
                              onClick={() => a.confirm ? setConfirm({ text: a.confirm, label: a.label, yes: () => run(id, () => a.run(r), a.done) }) : run(id, () => a.run(r), a.done)}>{a.label}</button>
                          ))}
                          {cfg.toggle && <button disabled={working} className={link}
                            onClick={() => { const t = cfg.toggle!(r, !active); run(id, () => api(t.path, { method: t.method ?? "PATCH" }), active ? "Deactivated." : "Activated."); }}>{active ? "Deactivate" : "Activate"}</button>}
                          {cfg.deletePath && (!cfg.adminDelete || user?.role === "ADMIN") && <button disabled={working} className={`${link} !text-red-700`}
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

      {pages > 1 && (
        <nav aria-label="List pages" className="mt-5 flex items-center justify-end gap-4 text-sm">
          <button className={link} disabled={!page} onClick={() => { setPage(page - 1); setQ(""); }}>Previous</button>
          <span>Page {page + 1} of {pages}</span>
          <button className={link} disabled={page + 1 >= pages} onClick={() => { setPage(page + 1); setQ(""); }}>Next</button>
        </nav>
      )}

      {record && (
        <dialog ref={node => { if (node && !node.open) node.showModal(); }} onClose={() => setRecord(null)}
          aria-label={cfg.title + " details"} className="fixed m-auto max-h-[85dvh] w-[94%] max-w-2xl overflow-y-auto rounded-3xl bg-white p-7 text-ink shadow-2xl backdrop:bg-navy-900/60">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl text-navy-700">{cfg.title} #{cfg.idOf(record)}</h2>
            <button aria-label="Close" onClick={() => setRecord(null)}><X size={20} /></button>
          </div>
          <dl className="grid gap-4 rounded-xl bg-lilac-50 p-4 text-sm sm:grid-cols-2">
            {cfg.columns.map(c => <div key={c.label} className="min-w-0 break-words">
              <dt className="mb-1 text-xs uppercase tracking-wide text-ink/60">{c.label}</dt>
              <dd>{c.cell(record)}</dd>
            </div>)}
            {cfg.isActive && <div><dt>Status</dt><dd>{cfg.isActive(record) ? "Active" : "Inactive"}</dd></div>}
          </dl>
          <div className="mt-5 space-y-4 text-sm">
            {cfg.details?.(record)}
            {cfg.view?.(record, text => { setRecord(null); setNotice({ ok: true, text }); reload(); })}
          </div>
        </dialog>
      )}

      {form && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-navy-900/60 p-4 sm:items-center" onKeyDown={e => e.key === "Escape" && !saving && setForm(null)}>
          <form onSubmit={save} noValidate role="dialog" aria-modal="true" aria-label={form.row ? (cfg.editTitle ?? `Edit ${cfg.noun}`) : `Add ${cfg.noun}`}
            className="my-8 w-full max-w-2xl rounded-3xl bg-white p-7 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-3xl text-navy-700">{form.row ? (cfg.editTitle ?? `Edit ${cfg.noun}`) : `Add ${cfg.noun}`}</h2>
              <button type="button" disabled={saving} onClick={() => setForm(null)} aria-label="Close" className="rounded-full p-2 text-navy-700 hover:bg-lilac-50"><X size={20} aria-hidden="true" /></button>
            </div>
            {cfg.details && form.row && <div className="mt-5 rounded-xl bg-lilac-50 p-4 text-sm text-ink/80">{cfg.details(form.row)}</div>}
            <fieldset disabled={saving} className="mt-6 grid min-w-0 gap-x-4 gap-y-4 sm:grid-cols-2">
              {visible.map(f => <FieldInput key={f.key} f={f} value={values[f.key] ?? ""} error={errs[f.key]} onChange={v => setValues(s => ({ ...s, [f.key]: v }))} />)}
              {cfg.extraFields?.(form.row)}
            </fieldset>
            {formError && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">{formError}</p>}
            <div className="mt-7 flex justify-end gap-3">
              <button type="button" disabled={saving} onClick={() => setForm(null)} className="rounded-full border border-navy-700 px-6 py-2.5 text-navy-700 hover:bg-navy-700 hover:text-white">Cancel</button>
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
              <button autoFocus disabled={busy !== null} onClick={confirm.yes} className="rounded-full bg-red-700 px-6 py-2 text-white hover:bg-red-800">{confirm.label}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
