"use client";
import { useState } from "react";
import Chip from "@/components/admin/Chip";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty, stamp } from "@/lib/admin";

interface PE { id: number; name?: string; phone?: string; email?: string; packageName?: string; message?: string; status: string; contactNotes?: string; createdAt?: string }
interface GE { id: number; patientName?: string; patientEmail?: string; patientPhone?: string; country?: string; enquiryType?: string; message?: string; treatmentInterest?: string; preferredDate?: string; status: string; staffResponse?: string; createdAt?: string }
const tone = (s: string) => (["PENDING", "NEW"].includes(s) ? "warn" : ["RESOLVED", "RESPONDED", "CLOSED"].includes(s) ? "good" : s === "CANCELLED" ? "muted" : "info");
const sel = (arr: string[]) => arr.map(v => ({ value: v, label: pretty(v) }));
const byDate = (a: { createdAt?: string }, b: { createdAt?: string }) => (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

const pkg: Config<PE> = {
  title: "Package enquiries", subtitle: "People who asked about a health package. Contact them, then update the status.", noun: "enquiry", editTitle: "Update enquiry",
  listPath: "/package-enquiries", idOf: r => r.id, sort: byDate,
  columns: [
    { label: "Received", cell: r => stamp(r.createdAt) },
    { label: "Contact", cell: r => <>{r.name}<span className="block text-xs text-ink/55">{r.phone}</span></> },
    { label: "Package", cell: r => r.packageName || "—" },
    { label: "Message", cell: r => r.message || "—", className: "max-w-xs truncate" },
    { label: "Status", cell: r => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: r => <><p><b className="font-medium">{r.name}</b> · {r.phone} · {r.email}</p><p className="mt-1">Package: {r.packageName}</p><p className="mt-2 whitespace-pre-line">{r.message || "No message."}</p></>,
  fields: [
    { key: "status", label: "Status", type: "select", required: true, options: sel(["PENDING", "CONTACTED", "RESOLVED", "CANCELLED"]) },
    { key: "contactNotes", label: "Notes", type: "textarea", hint: "What you discussed or agreed." },
  ],
  toForm: r => ({ status: r?.status ?? "PENDING", contactNotes: r?.contactNotes ?? "" }),
  updatePath: r => `/package-enquiries/${r.id}/status`, updateMethod: "PATCH", toUpdate: v => ({ status: v.status, contactNotes: v.contactNotes.trim() || undefined }),
  deletePath: r => `/package-enquiries/${r.id}`,
};

const gen: Config<GE> = {
  title: "General enquiries", subtitle: "Messages from the International patients page and the contact forms.", noun: "enquiry", editTitle: "Update enquiry",
  listPath: "/enquiries?size=100&sort=createdAt,desc", idOf: r => r.id, sort: byDate,
  columns: [
    { label: "Received", cell: r => stamp(r.createdAt) },
    { label: "From", cell: r => <>{r.patientName}<span className="block text-xs text-ink/55">{r.country}</span></> },
    { label: "Message", cell: r => r.message || "—", className: "max-w-sm truncate" },
    { label: "Status", cell: r => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: r => <><p><b className="font-medium">{r.patientName}</b> · {r.patientEmail} · {r.patientPhone || "no phone"} · {r.country}</p>{r.treatmentInterest && <p className="mt-1">Interested in: {r.treatmentInterest}</p>}{r.preferredDate && <p className="mt-1">Preferred date: {r.preferredDate}</p>}<p className="mt-2 whitespace-pre-line">{r.message}</p></>,
  fields: [
    { key: "status", label: "Status", type: "select", required: true, options: sel(["NEW", "IN_PROGRESS", "RESPONDED", "CLOSED"]) },
    { key: "staffResponse", label: "Our reply (record)", type: "textarea", hint: "This records your reply. Contact the person by email or phone yourself." },
  ],
  toForm: r => ({ status: r?.status ?? "NEW", staffResponse: r?.staffResponse ?? "" }),
  updatePath: r => `/enquiries/${r.id}`, updateMethod: "PATCH", toUpdate: v => ({ status: v.status, staffResponse: v.staffResponse.trim() || undefined }),
  deletePath: r => `/enquiries/${r.id}`,
};

export default function Page() {
  const [tab, setTab] = useState<"pkg" | "gen">("pkg");
  const t = (id: "pkg" | "gen", label: string) => (
    <button onClick={() => setTab(id)} aria-pressed={tab === id}
      className={`border-b-2 pb-2 font-display text-2xl transition-colors ${tab === id ? "border-lilac-500 text-navy-700" : "border-transparent text-ink/50 hover:text-navy-700"}`}>{label}</button>
  );
  return (
    <>
      <div className="mb-8 flex gap-8 border-b border-navy-700/15">{t("pkg", "Package enquiries")}{t("gen", "General enquiries")}</div>
      {tab === "pkg" ? <ResourceManager key="pkg" cfg={pkg} /> : <ResourceManager key="gen" cfg={gen} />}
    </>
  );
}