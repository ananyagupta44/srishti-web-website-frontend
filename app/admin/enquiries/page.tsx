"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { CalendarCheck, Check, FlaskConical, Globe2, HousePlus, MessagesSquare, Package } from "lucide-react";
import { control } from "@/components/admin/RecordAction";
import "./inbox.css";
import Appointments from "@/components/admin/Appointments";
import Chip from "@/components/admin/Chip";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty, stamp } from "@/lib/admin";

interface PE {
  id: number;
  userId?: number;
  name?: string;
  phone?: string;
  email?: string;
  packageName?: string;
  packageId?: number;
  message?: string;
  status: string;
  contactNotes?: string;
  contactedByUserName?: string | null;
  createdAt?: string;
}

interface GE {
  id: number;
  patientId?: number | null;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  country?: string;
  enquiryType?: string;
  message?: string;
  treatmentInterest?: string | null;
  preferredDate?: string | null;
  status: string;
  staffResponse?: string | null;
  createdAt?: string;
}

interface HNR {
  id: number;
  service?: {
    id: number;
    name: string;
    price?: number | null;
  };
  user?: {
    id: number;
    name?: string;
    phone?: string;
    email?: string;
  };
  address: string;
  preferredDate: string;
  preferredTimeSlot: string;
  status: string;
  createdAt?: string;
}


const tone = (s: string) =>
  ["PENDING", "NEW"].includes(s)
    ? "warn"
    : ["RESOLVED", "RESPONDED", "CLOSED", "CONFIRMED", "COMPLETED"].includes(s)
      ? "good"
      : ["CANCELLED", "REJECTED"].includes(s)
        ? "muted"
        : "info";

const sel = (arr: string[]) => arr.map((v) => ({ value: v, label: pretty(v) }));

const byDate = (a: { createdAt?: string }, b: { createdAt?: string }) =>
  (b.createdAt ?? "").localeCompare(a.createdAt ?? "");

const patientStatuses = ["NEW", "IN_REVIEW", "RESPONDED", "CLOSED"];
const packageStatuses = ["PENDING", "CONTACTED", "RESOLVED", "CANCELLED"];
const nursingStatuses = ["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

const pkg: Config<PE> = {
  title: "Package enquiries",
  subtitle: "People who asked about a health checkup package. Contact them, then update the status.",
  noun: "enquiry",
  editTitle: "Update package enquiry",
  listPath: "/package-enquiries",
  detailPath: r => "/package-enquiries/" + r.id,
  idOf: (r) => r.id,
  sort: byDate,
  columns: [
    { label: "Received", cell: (r) => stamp(r.createdAt) },
    {
      label: "Contact",
      cell: (r) => (
        <>
          {r.name || "—"}
          <span className="block text-xs text-ink/55">{r.phone || r.email || ""}</span>
        </>
      ),
    },
    { label: "Package", cell: (r) => r.packageName || "—" },
    { label: "Message", cell: r => <span className="line-clamp-2">{r.message || "—"}</span> },
    { label: "Status", cell: (r) => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: (r) => (
    <>
      <p>
        <b className="font-medium">{r.name}</b> · {r.phone || "no phone"} · {r.email || "no email"}
      </p>
      <p className="mt-1">Package: {r.packageName || "—"}</p>
      {r.contactedByUserName && (
        <p className="mt-1 text-xs text-ink/60">Last handled by: {r.contactedByUserName}</p>
      )}
      <p className="mt-2 whitespace-pre-line">{r.message || "No message."}</p>
    </>
  ),
  fields: [
    {
      key: "status",
      label: "Status",
      type: "select",
      required: true,
      options: sel(packageStatuses),
    },
    {
      key: "contactNotes",
      label: "Contact notes",
      type: "textarea",
      hint: "What you discussed or agreed with the patient.",
    },
  ],
  toForm: (r) => ({ status: r?.status ?? "PENDING", contactNotes: r?.contactNotes ?? "" }),
  updatePath: (r) => `/package-enquiries/${r.id}/status`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({
    status: v.status,
    contactNotes: v.contactNotes.trim() || undefined,
  }),
  deletePath: (r) => `/package-enquiries/${r.id}`,
};

const topics = [
  { type: "GENERAL", prefix: "General question", label: "General question" },
  { type: "TREATMENT", prefix: "Treatment enquiry", label: "Treatment question" },
  { type: "ESTIMATE", prefix: "Get an estimate", label: "Cost estimate" },
  { type: "SECOND_OPINION", prefix: "Second opinion", label: "Second opinion" },
  { type: "APPOINTMENT", prefix: "Plan an appointment", label: "Appointment enquiry" },
  { type: "CONTACT", prefix: "Please contact me", label: "Callback request" },
];

// The international form puts the topic in brackets at the start of the message.
function describe(r: GE) {
  const type = r.enquiryType || "GENERAL";
  const international = type === "INTERNATIONAL";
  const text = r.message?.trim() || "";
  const tag = international && topics.find(t => text.startsWith("[" + t.prefix + "]"));
  const topic = tag || topics.find(t => t.type === type);
  return {
    international,
    type: topic?.type ?? "OTHER",
    label: topic?.label ?? (international ? "International enquiry" : pretty(type)),
    message: tag ? text.slice(tag.prefix.length + 2).trim() : text,
  };
}

function PatientTopic({ row }: { row: GE }) {
  const { international, label } = describe(row);
  return (
    <div className="space-y-1">
      <span className="block font-medium text-navy-900">{label}</span>
      {international && (
        <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800">
          <Globe2 size={13} className="shrink-0" aria-hidden />
          {row.country || "International"}
        </span>
      )}
      {row.treatmentInterest && <span className="block text-xs text-ink/70">{row.treatmentInterest}</span>}
    </div>
  );
}

const gen: Config<GE> = {
  title: "Patient Enquiries",
  subtitle: "Review patient messages here. To confirm or reschedule a visit, open the relevant booking.",
  noun: "enquiry",
  editTitle: "Update enquiry",
  listPath: "/enquiries?size=200&sort=createdAt,desc",
  idOf: (r) => r.id,
  sort: byDate,
  searchText: r => [r.patientName, r.patientPhone, r.patientEmail, r.country, r.message,
    r.treatmentInterest, r.enquiryType, describe(r).label, r.staffResponse, r.id, pretty(r.status)].join(" "),
  columns: [
    {
      label: "Patient",
      cell: r => (
        <>
          <span className="font-medium text-navy-900">{r.patientName || "Unknown"}</span>
          <span className="block text-xs text-ink/65">{r.patientPhone || r.patientEmail}</span>
        </>
      ),
    },
    { label: "Enquiry", cell: r => <PatientTopic row={r} /> },
    { label: "Message", cell: r => <span className="line-clamp-2">{describe(r).message || "No message"}</span> },
    { label: "Received", cell: r => stamp(r.createdAt) },
    { label: "Status", cell: r => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: (r) => (
    <>
      <p>
        <b className="font-medium">{r.patientName}</b> · {r.patientEmail || "no email"} ·{" "}
        {r.patientPhone || "no phone"} {r.country ? `· ${r.country}` : ""}
      </p>
      <p className="mt-1">
        Type: <b>{pretty(r.enquiryType || "GENERAL")}</b>
        {r.treatmentInterest ? ` · Interest: ${r.treatmentInterest}` : ""}
      </p>
      {r.preferredDate && <p className="mt-1">Preferred date: {r.preferredDate}</p>}
      <p className="mt-2 whitespace-pre-line">{r.message || "No message."}</p>
    </>
  ),
  fields: [
    {
      key: "status",
      label: "Status",
      type: "select",
      required: true,
      options: sel(patientStatuses),
    },
    {
      key: "staffResponse",
      label: "Staff response (record)",
      type: "textarea",
      hint: "Records your response and sets respondedAt timestamp.",
    },
  ],
  toForm: (r) => ({ status: r?.status ?? "NEW", staffResponse: r?.staffResponse ?? "" }),
  updatePath: (r) => `/enquiries/${r.id}`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({
    status: v.status,
    staffResponse: v.staffResponse.trim() || undefined,
  }),
  adminDelete: true,
  deletePath: (r) => `/enquiries/${r.id}`,
};

/* 3. Home Nursing Requests (/api/home-nursing-requests) */
const nursing: Config<HNR> = {
  title: "Home nursing requests",
  subtitle: "Patient requests for home nursing visits. Confirm, complete, or cancel scheduled visits.",
  noun: "request",
  editTitle: "Update home nursing request",
  detailPath: r => "/home-nursing-requests/" + r.id,
  listPath: "/home-nursing-requests?size=200&sort=createdAt,desc",
  idOf: (r) => r.id,
  sort: byDate,
  columns: [
    { label: "Received", cell: (r) => stamp(r.createdAt) },
    {
      label: "Patient",
      cell: (r) => (
        <>
          {r.user?.name || "—"}
          <span className="block text-xs text-ink/55">{r.user?.phone || r.user?.email || ""}</span>
        </>
      ),
    },
    {
      label: "Service & Slot",
      cell: (r) => (
        <>
          {r.service?.name || "—"}
          <span className="block text-xs text-ink/55">
            {r.preferredDate} · {pretty(r.preferredTimeSlot)}
          </span>
        </>
      ),
    },
    { label: "Address", cell: r => <span className="line-clamp-2">{r.address || "—"}</span> },
    { label: "Status", cell: (r) => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: (r) => (
    <>
      <p>
        <b className="font-medium">{r.user?.name || "Patient"}</b> · {r.user?.phone || "no phone"} ·{" "}
        {r.user?.email || "no email"}
      </p>
      <p className="mt-1">
        Service: <b>{r.service?.name || "—"}</b>
        {r.service?.price != null ? ` (₹${r.service.price})` : ""}
      </p>
      <p className="mt-1">
        Schedule: {r.preferredDate} ({pretty(r.preferredTimeSlot)})
      </p>
      <p className="mt-2 whitespace-pre-line">Address: {r.address}</p>
    </>
  ),
  fields: [],
  canEdit: r => ["PENDING", "CONFIRMED"].includes(r.status),
  editFields: r => [{
    key: "status", label: "New status", type: "select", required: true,
    options: sel(r.status === "PENDING" ? ["CONFIRMED", "CANCELLED"] : ["COMPLETED", "CANCELLED"]),
  }],
  toForm: () => ({ status: "" }),
  updatePath: (r) => `/home-nursing-requests/${r.id}/status`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({ status: v.status }),
  deletePath: (r) => `/home-nursing-requests/${r.id}`,
};

const groups = [
  {
    title: "Enquiries",
    items: [
      { id: "patients", name: "Patient Enquiries", hint: "General, treatment & international", icon: MessagesSquare },
      { id: "packages", name: "Package enquiries", hint: "Health checkup packages", icon: Package },
    ],
  },
  {
    title: "Visits & bookings",
    items: [
      { id: "nursing", name: "Home nursing", hint: "Requests for home visits", icon: HousePlus },
      { id: "tests", name: "Test bookings", hint: "Lab tests & home collection", icon: FlaskConical },
      { id: "treatments", name: "Treatment bookings", hint: "Procedure appointments", icon: CalendarCheck },
    ],
  },
];

function Inbox<T>({ config, statuses, initialStatus, patientInfo }: {
  config: Config<T>;
  statuses: string[];
  initialStatus: string;
  patientInfo?: (row: T) => ReturnType<typeof describe>;
}) {
  const [status, setStatus] = useState(statuses.includes(initialStatus) ? initialStatus : "");
  const [international, setInternational] = useState(false);
  const [topic, setTopic] = useState("");
  const listPath = status
    ? config.listPath + (config.listPath.includes("?") ? "&" : "?") + "status=" + status
    : config.listPath;
  const cfg: Config<T> = {
    ...config,
    listPath,
    empty: international || topic ? "No matching enquiries on this page. Try another topic or source."
      : status ? "No records with this status." : config.empty,
    filter: patientInfo ? row => {
      const info = patientInfo(row);
      return (!international || info.international) && (!topic || info.type === topic);
    } : undefined,
    pageFilterHint: patientInfo ? "International and topic filters apply to this page. Status applies to all pages." : undefined,
    toolbar: (
      <>
        {patientInfo && (
          <>
            <button type="button" aria-pressed={international} onClick={() => setInternational(!international)}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-teal-700/30 bg-white px-3 py-2 text-sm font-medium text-teal-800 transition hover:bg-teal-50 aria-pressed:bg-teal-700 aria-pressed:text-white">
              <Globe2 size={16} aria-hidden /> International only
              {international && <Check size={15} aria-hidden />}
            </button>
            <select aria-label="Enquiry topic" value={topic} onChange={e => setTopic(e.target.value)} className={control + " sm:w-auto"}>
              <option value="">All topics</option>
              {topics.map(t => <option key={t.type} value={t.type}>{t.label}</option>)}
              <option value="OTHER">Other</option>
            </select>
          </>
        )}
        <select aria-label="Status" value={status} onChange={e => setStatus(e.target.value)} className={control + " sm:w-auto"}>
          <option value="">All statuses</option>
          {statuses.map(s => <option key={s} value={s}>{pretty(s)}</option>)}
        </select>
      </>
    ),
  };
  return <ResourceManager key={listPath} cfg={cfg} />;
}

export default function Page() {
  const query = useSearchParams();
  const requested = query.get("view");
  const tab = groups.flatMap(g => g.items).find(item => item.id === requested)?.id
    ?? (query.has("nursing") ? "nursing" : "patients");
  const status = query.get("status") || "";

  return (
    <>
      <nav aria-label="Enquiry categories" className="mb-7 grid gap-5 md:grid-cols-[2fr_3fr]">
        {groups.map(group => (
          <div key={group.title} className="flex flex-col">
            <p className="mb-2 text-xs font-medium uppercase tracking-[.14em] text-navy-700">{group.title}</p>
            <div className={`grid grow gap-2 ${group.items.length === 2 ? "grid-cols-2" : "grid-cols-3"}`}>
              {group.items.map(({ id, name, hint, icon: Icon }) => {
                const active = tab === id;
                return (
                  <Link key={id} href={"/admin/enquiries?view=" + id} scroll={false} aria-current={active ? "page" : undefined}
                    className={`relative flex flex-col rounded-2xl border p-2.5 transition xl:p-4 ${active
                      ? "border-navy-700 bg-navy-700 text-white shadow-md"
                      : "border-navy-700/10 bg-white text-navy-900 hover:border-lilac-500 hover:shadow-sm"}`}>
                    <Icon size={20} aria-hidden className={active ? "text-cyan-200" : "text-navy-600"} />
                    {active && <Check size={16} aria-hidden className="absolute right-3 top-3" />}
                    <span className="mt-2 text-sm font-medium leading-tight [overflow-wrap:anywhere] xl:text-base">{name}</span>
                    <span className={`mt-1 hidden text-xs md:block ${active ? "text-blue-100" : "text-ink/65"}`}>{hint}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>
      <div className="admin-enquiry-inbox" key={tab + status}>
        {tab === "patients" && <Inbox config={gen} statuses={patientStatuses} initialStatus={status} patientInfo={describe} />}
        {tab === "packages" && <Inbox config={pkg} statuses={packageStatuses} initialStatus={status} />}
        {tab === "nursing" && <Inbox config={nursing} statuses={nursingStatuses} initialStatus={status} />}
        {tab === "tests" && <Appointments type="TEST" />}
        {tab === "treatments" && <Appointments type="TREATMENT" />}
      </div>
    </>
  );
}
