"use client";

import { useState } from "react";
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

interface Appt {
  id: number;
  patientId?: number;
  patientName?: string;
  doctorId?: number | null;
  doctorName?: string | null;
  serviceId?: number | null;
  serviceName?: string | null;
  type: "DOCTOR" | "TEST" | "TREATMENT" | string;
  preferredAt?: string;
  startAt?: string;
  endAt?: string;
  patientTimeZone?: string;
  status: string;
  reason?: string | null;
  collectionType?: "HOME" | "HOSPITAL" | string | null;
  collectionAddress?: string | null;
  cancellationReason?: string | null;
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

function fmtSlot(iso?: string, tz?: string) {
  if (!iso) return "—";
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      ...(tz ? { timeZone: tz } : {}),
    }).format(new Date(iso));
  } catch {
    return stamp(iso);
  }
}

/* 1. Package Enquiries (/api/package-enquiries) */
const pkg: Config<PE> = {
  title: "Package enquiries",
  subtitle: "People who asked about a health checkup package. Contact them, then update the status.",
  noun: "enquiry",
  editTitle: "Update package enquiry",
  listPath: "/package-enquiries",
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
    { label: "Message", cell: (r) => r.message || "—", className: "max-w-xs truncate" },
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
      options: sel(["PENDING", "CONTACTED", "RESOLVED", "CANCELLED"]),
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

/* 2. General & Treatment Enquiries (/api/enquiries) */
const gen: Config<GE> = {
  title: "General & treatment enquiries",
  subtitle: "Messages from contact forms, international patients, and treatment/second-opinion requests.",
  noun: "enquiry",
  editTitle: "Update enquiry",
  listPath: "/enquiries?size=200&sort=createdAt,desc",
  idOf: (r) => r.id,
  sort: byDate,
  columns: [
    { label: "Received", cell: (r) => stamp(r.createdAt) },
    {
      label: "From",
      cell: (r) => (
        <>
          {r.patientName || "—"}
          <span className="block text-xs text-ink/55">
            {r.patientPhone || r.patientEmail || r.country || ""}
          </span>
        </>
      ),
    },
    {
      label: "Type / Interest",
      cell: (r) => (
        <>
          <span className="font-medium text-navy-700">{pretty(r.enquiryType || "GENERAL")}</span>
          {r.treatmentInterest && (
            <span className="block text-xs text-ink/60">{r.treatmentInterest}</span>
          )}
        </>
      ),
    },
    { label: "Message", cell: (r) => r.message || "—", className: "max-w-sm truncate" },
    { label: "Status", cell: (r) => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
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
      options: sel(["NEW", "IN_REVIEW", "RESPONDED", "CLOSED"]),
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
  deletePath: (r) => `/enquiries/${r.id}`,
};

/* 3. Home Nursing Requests (/api/home-nursing-requests) */
const nursing: Config<HNR> = {
  title: "Home nursing requests",
  subtitle: "Patient requests for home nursing visits. Confirm, complete, or cancel scheduled visits.",
  noun: "request",
  editTitle: "Update home nursing request",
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
    { label: "Address", cell: (r) => r.address || "—", className: "max-w-xs truncate" },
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
  fields: [
    {
      key: "status",
      label: "Status",
      type: "select",
      required: true,
      options: sel(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]),
      hint: "Allowed transitions: PENDING → CONFIRMED / CANCELLED, CONFIRMED → COMPLETED / CANCELLED.",
    },
  ],
  toForm: (r) => ({ status: r?.status ?? "PENDING" }),
  updatePath: (r) => `/home-nursing-requests/${r.id}/status`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({ status: v.status }),
  deletePath: (r) => `/home-nursing-requests/${r.id}`,
};

/* 4. Lab Tests & Home Sample Collection (/api/appointments filtered to TEST) */
const tests: Config<Appt> = {
  title: "Test & home sample collection",
  subtitle: "Diagnostic lab test bookings including HOME sample collection and HOSPITAL visits.",
  noun: "test booking",
  editTitle: "Update test booking",
  listPath: "/appointments",
  filter: (r) => r.type === "TEST",
  idOf: (r) => r.id,
  sort: byDate,
  columns: [
    { label: "Preferred slot", cell: (r) => fmtSlot(r.startAt || r.preferredAt, r.patientTimeZone) },
    { label: "Patient", cell: (r) => r.patientName || `#${r.patientId ?? "—"}` },
    { label: "Test / Service", cell: (r) => r.serviceName || "—" },
    {
      label: "Collection",
      cell: (r) =>
        r.collectionType === "HOME" ? (
          <>
            <span className="font-semibold text-navy-700">Home collection</span>
            <span className="block max-w-xs truncate text-xs text-ink/60">
              {r.collectionAddress || "Address not specified"}
            </span>
          </>
        ) : (
          <span>{pretty(r.collectionType || "HOSPITAL")}</span>
        ),
    },
    { label: "Status", cell: (r) => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: (r) => (
    <>
      <p>
        <b className="font-medium">{r.patientName}</b> · Test: <b>{r.serviceName || "—"}</b>
      </p>
      <p className="mt-1">Slot: {fmtSlot(r.startAt || r.preferredAt, r.patientTimeZone)}</p>
      <p className="mt-1">
        Collection mode: <b>{pretty(r.collectionType || "HOSPITAL")}</b>
      </p>
      {r.collectionAddress && (
        <p className="mt-1 whitespace-pre-line">Collection address: {r.collectionAddress}</p>
      )}
      {r.reason && <p className="mt-2 whitespace-pre-line">Notes: {r.reason}</p>}
      {r.cancellationReason && (
        <p className="mt-1 text-red-700">Reason: {r.cancellationReason}</p>
      )}
    </>
  ),
  fields: [
    {
      key: "status",
      label: "Status",
      type: "select",
      required: true,
      options: sel(["PENDING", "CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"]),
    },
    {
      key: "cancellationReason",
      label: "Rejection / cancellation reason",
      type: "textarea",
      hint: "Required when rejecting or cancelling a booking; sent to the patient.",
    },
  ],
  toForm: (r) => ({
    status: r?.status ?? "PENDING",
    cancellationReason: r?.cancellationReason ?? "",
  }),
  updatePath: (r) => `/appointments/${r.id}/status`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({
    status: v.status,
    cancellationReason: v.cancellationReason.trim() || null,
  }),
  deletePath: (r) => `/appointments/${r.id}`,
};

/* 5. Treatment Bookings (/api/appointments filtered to TREATMENT) */
const treatments: Config<Appt> = {
  title: "Treatment bookings",
  subtitle: "Scheduled hospital treatment and therapy requests.",
  noun: "treatment booking",
  editTitle: "Update treatment booking",
  listPath: "/appointments",
  filter: (r) => r.type === "TREATMENT",
  idOf: (r) => r.id,
  sort: byDate,
  columns: [
    { label: "Preferred slot", cell: (r) => fmtSlot(r.startAt || r.preferredAt, r.patientTimeZone) },
    { label: "Patient", cell: (r) => r.patientName || `#${r.patientId ?? "—"}` },
    {
      label: "Treatment & Doctor",
      cell: (r) => (
        <>
          {r.serviceName || "—"}
          {r.doctorName && <span className="block text-xs text-ink/55">{r.doctorName}</span>}
        </>
      ),
    },
    { label: "Reason", cell: (r) => r.reason || "—", className: "max-w-xs truncate" },
    { label: "Status", cell: (r) => <Chip tone={tone(r.status)}>{pretty(r.status)}</Chip> },
  ],
  details: (r) => (
    <>
      <p>
        <b className="font-medium">{r.patientName}</b> · Treatment: <b>{r.serviceName || "—"}</b>
      </p>
      <p className="mt-1">Slot: {fmtSlot(r.startAt || r.preferredAt, r.patientTimeZone)}</p>
      {r.doctorName && <p className="mt-1">Assigned doctor: {r.doctorName}</p>}
      {r.reason && <p className="mt-2 whitespace-pre-line">Reason: {r.reason}</p>}
      {r.cancellationReason && (
        <p className="mt-1 text-red-700">Reason: {r.cancellationReason}</p>
      )}
    </>
  ),
  fields: [
    {
      key: "status",
      label: "Status",
      type: "select",
      required: true,
      options: sel(["PENDING", "CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"]),
    },
    {
      key: "cancellationReason",
      label: "Rejection / cancellation reason",
      type: "textarea",
      hint: "Optional note sent to the patient if rejected or cancelled.",
    },
  ],
  toForm: (r) => ({
    status: r?.status ?? "PENDING",
    cancellationReason: r?.cancellationReason ?? "",
  }),
  updatePath: (r) => `/appointments/${r.id}/status`,
  updateMethod: "PATCH",
  toUpdate: (v) => ({
    status: v.status,
    cancellationReason: v.cancellationReason.trim() || null,
  }),
  deletePath: (r) => `/appointments/${r.id}`,
};

type TabKey = "pkg" | "gen" | "nursing" | "tests" | "treatments";

export default function Page() {
  const [tab, setTab] = useState<TabKey>("pkg");

  const t = (id: TabKey, label: string) => (
    <button
      onClick={() => setTab(id)}
      aria-pressed={tab === id}
      className={`shrink-0 border-b-2 pb-2 font-display text-xl transition-colors sm:text-2xl ${
        tab === id
          ? "border-lilac-500 text-navy-700"
          : "border-transparent text-ink/50 hover:text-navy-700"
      }`}
    >
      {label}
    </button>
  );

  return (
    <>
      <div className="mb-8 flex gap-6 overflow-x-auto border-b border-navy-700/15 sm:gap-8">
        {t("pkg", "Package enquiries")}
        {t("gen", "General & treatment enquiries")}
        {t("nursing", "Home nursing")}
        {t("tests", "Tests & home collection")}
        {t("treatments", "Treatment bookings")}
      </div>

      {tab === "pkg" && <ResourceManager key="pkg" cfg={pkg} />}
      {tab === "gen" && <ResourceManager key="gen" cfg={gen} />}
      {tab === "nursing" && <ResourceManager key="nursing" cfg={nursing} />}
      {tab === "tests" && <ResourceManager key="tests" cfg={tests} />}
      {tab === "treatments" && <ResourceManager key="treatments" cfg={treatments} />}
    </>
  );
}