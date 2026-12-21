"use client";
import { useEffect, useRef, useState } from "react";
import { Download, Trash2, Upload } from "lucide-react";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { stamp, useOptions } from "@/lib/admin";
import { downloadDocument, loadDocuments, toDocument, type PatientDocument } from "@/lib/documents";

const field = "w-full rounded-xl border border-navy-700/25 bg-white px-4 py-2.5 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200";

export default function Page() {
  const { user } = useAuth();
  const patients = useOptions("/admin/users", u => (u.role === "PATIENT" ? { value: u.id, label: `${u.name} (${u.phone})` } : null));
  const [pid, setPid] = useState("");
  const [files, setFiles] = useState<{ pid: string; attempt: number; items: PatientDocument[] }>();
  const [type, setType] = useState("LAB_REPORT");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [attempt, setAttempt] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const docs = files?.pid === pid && files.attempt === attempt ? files.items : null;
  function choosePatient(value: string) {
    setPid(value);
    setMsg(null);
    setFile(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  useEffect(() => {
    if (!pid) return;
    let off = false;
    loadDocuments(pid).then(r => { if (!off) setFiles({ pid, attempt, items: r }); }).catch(() => { if (!off) { setFiles({ pid, attempt, items: [] }); setMsg({ ok: false, text: "We could not load this patient's reports." }); } });
    return () => { off = true; };
  }, [pid, attempt]);

  const fail = (e: unknown, fallback: string) => setMsg({ ok: false, text: e instanceof ApiError ? e.message : fallback });

  async function upload(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!pid || !file || !user) { setMsg({ ok: false, text: "Choose a patient and a file first." }); return; }
    if (file.size > 5 * 1024 * 1024) { setMsg({ ok: false, text: "The file is larger than 5 MB." }); return; }
    setBusy("upload");
    try {
      const fd = new FormData();
      fd.append("file", file); fd.append("documentType", type);
      await api("/patients/" + encodeURIComponent(pid) + "/documents", { method: "POST", body: fd });
      setFile(null); if (fileRef.current) fileRef.current.value = "";
      setMsg({ ok: true, text: "Uploaded. The patient can now see it under My reports." }); setAttempt(n => n + 1);
    } catch (err) { fail(err, "The upload failed. Please try again."); }
    finally { setBusy(null); }
  }

  async function remove(d: PatientDocument) {
    if (!window.confirm(`Delete "${d.title}"? This cannot be undone.`)) return;
    setBusy(String(d.id)); setMsg(null);
    try { await api(`/documents/${d.id}`, { method: "DELETE" }); setMsg({ ok: true, text: "Deleted." }); setAttempt(n => n + 1); }
    catch (err) { fail(err, "We could not delete it."); }
    finally { setBusy(null); }
  }

  async function details(d: PatientDocument) {
    setBusy(String(d.id));
    try {
      const file = toDocument(await api("/documents/" + d.id));
      const summary = [file.fileName || file.title, file.rawType, file.mime, file.size && Math.ceil(file.size / 1024) + " KB", stamp(file.createdAt), file.uploadedBy === "You" ? "Patient" : file.uploadedBy].filter(Boolean);
      setMsg({ ok: true, text: summary.join(" · ") });
    } catch (err) { fail(err, "Could not load file details."); }
    finally { setBusy(null); }
  }

  async function download(d: PatientDocument) {
    setBusy(String(d.id));
    try { await downloadDocument(d); } catch (err) { fail(err, "The download failed."); } finally { setBusy(null); }
  }

  return (
    <>
      <h1 className="font-display text-4xl leading-tight text-navy-700 md:text-5xl">Reports</h1>
      <p className="mt-1 text-ink/65">Upload a report or prescription for a patient. They see it under My reports.</p>

      <div className="mt-8 max-w-md">
        <label className="mb-1 block text-sm text-navy-700">Patient</label>
        {patients && patients.length > 0 ? (
          <select value={pid} disabled={!!busy} onChange={e => choosePatient(e.target.value)} className={field}>
            <option value="">Choose a patient…</option>
            {patients.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        ) : (
          <>
            <input type="number" min={1} value={pid} disabled={!!busy} onChange={e => choosePatient(e.target.value)} placeholder="Patient account number" className={field} />
            <p className="mt-1 text-xs text-ink/55">The list of patients is only available to administrators. Enter the patient&apos;s account number.</p>
          </>
        )}
      </div>

      {msg && <p role={msg.ok ? "status" : "alert"} className={`mt-6 rounded-xl px-5 py-3 text-sm ${msg.ok ? "bg-emerald-100 text-emerald-900" : "bg-red-100 text-red-800"}`}>{msg.text}</p>}

      {pid && (
        <>
          <form onSubmit={upload} className="mt-8 grid max-w-3xl gap-4 rounded-2xl bg-white p-6 ring-1 ring-navy-700/10 sm:grid-cols-[1fr_200px_auto] sm:items-end">
            <label className="block"><span className="mb-1 block text-sm text-navy-700">File (PDF, JPG or PNG, up to 5 MB)</span>
              <input ref={fileRef} type="file" accept="application/pdf,image/png,image/jpeg" onChange={e => setFile(e.target.files?.[0] ?? null)} className={field} /></label>
            <label className="block"><span className="mb-1 block text-sm text-navy-700">Type</span>
              <select value={type} onChange={e => setType(e.target.value)} className={field}>
                <option value="LAB_REPORT">Lab report</option>
                <option value="DISCHARGE_SUMMARY">Discharge summary</option>
                <option value="INSURANCE_CLAIM">Insurance claim</option>
                <option value="PRESCRIPTION">Prescription</option><option value="OTHER">Other</option>
              </select></label>
            <button disabled={busy === "upload"} className="inline-flex items-center justify-center gap-2 rounded-full bg-navy-700 px-7 py-2.5 text-white hover:bg-navy-900 disabled:opacity-60">
              <Upload size={16} aria-hidden="true" /> {busy === "upload" ? "Uploading…" : "Upload"}
            </button>
          </form>

          <h2 className="mt-10 font-display text-3xl text-navy-700">Files for this patient</h2>
          {!docs ? <div role="status" aria-label="Loading" className="mt-4 h-24 animate-pulse rounded-2xl bg-white" />
            : docs.length === 0 ? <p className="mt-4 text-ink/65">No files yet.</p>
            : (
              <ul className="mt-4 border-t border-navy-700/30">
                {docs.map(d => (
                  <li key={String(d.id)} className="flex flex-wrap items-center justify-between gap-4 border-b border-navy-700/15 py-4">
                    <div><p className="font-display text-2xl text-navy-700">{d.title}</p><p className="text-sm text-ink/60">{d.rawType.replace(/_/g, " ").toLowerCase()} · {stamp(d.createdAt)}</p></div>
                    <div className="flex gap-4 text-sm">
                      <button disabled={busy === String(d.id)} onClick={() => download(d)} className="inline-flex items-center gap-1.5 text-navy-700 hover:underline"><Download size={15} aria-hidden="true" /> Download</button>
                      <button disabled={busy === String(d.id)} onClick={() => details(d)} className="text-navy-700 hover:underline">Details</button>
                      {user?.role === "ADMIN" && <button disabled={busy === String(d.id)} onClick={() => remove(d)} className="inline-flex items-center gap-1.5 text-red-700 hover:underline"><Trash2 size={15} aria-hidden="true" /> Delete</button>}
                    </div>
                  </li>
                ))}
              </ul>
            )}
        </>
      )}
    </>
  );
}