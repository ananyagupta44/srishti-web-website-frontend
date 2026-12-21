"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import ResourceManager, { type Config } from "./ResourceManager";
import RecordAction, { control } from "./RecordAction";
import Chip from "./Chip";
import { pretty, stamp } from "@/lib/admin";

interface Appointment {
  id: number; patientId: number; patientName?: string; doctorName?: string; serviceName?: string;
  type: string; status: string; startAt?: string; preferredAt?: string; endAt?: string; reason?: string;
  collectionType?: string; collectionAddress?: string; cancellationReason?: string;
}

function indiaTime(iso?: string) {
  if (!iso || !Number.isFinite(Date.parse(iso))) return "";
  return new Date(Date.parse(iso) + 330 * 60000).toISOString().slice(0, 16);
}

const path = (r: Appointment) => "/appointments/" + r.id;

export default function Appointments({ type }: { type?: "TEST" | "TREATMENT" }) {
  const initial = useSearchParams().get("status");
  const statuses = ["PENDING", "CONFIRMED", "COMPLETED", "REJECTED", "CANCELLED"];
  const [status, setStatus] = useState(initial && statuses.includes(initial) ? initial : "");
  const cfg: Config<Appointment> = {
    title: type === "TEST" ? "Tests & home collection" : type === "TREATMENT" ? "Treatment bookings" : "Appointments",
    subtitle: "Times are in India Standard Time. Open a booking to review, reschedule or change its status.",
    noun: "appointment", listPath: "/appointments" + (status ? "?status=" + status : ""),
    toolbar: <select value={status} onChange={e => setStatus(e.target.value)} aria-label="Appointment status" className={control + " sm:w-auto"}>
      <option value="">All statuses</option>
      {statuses.map(s => <option key={s} value={s}>{pretty(s)}</option>)}
    </select>,
    filter: r => !type || r.type === type,
    detailPath: path, deletePath: path, adminDelete: true, idOf: r => r.id,
    columns: [
      { label: "Date & time", cell: r => stamp(r.startAt || r.preferredAt) },
      { label: "Patient", cell: r => <>{r.patientName} <span className="text-ink/60">#{r.patientId}</span></> },
      { label: "Booking", cell: r => <>{pretty(r.type)}<span className="block text-ink/70">{r.doctorName || r.serviceName}</span></> },
      { label: "Status", cell: r => <Chip tone={r.status === "CONFIRMED" ? "info" : r.status === "COMPLETED" ? "good" : "muted"}>{pretty(r.status)}</Chip> },
    ],
    view: (r, saved) => <>
      {r.collectionType && <p>Collection · {pretty(r.collectionType)} {r.collectionAddress}</p>}
      {r.cancellationReason && <p>Cancellation reason · {r.cancellationReason}</p>}
      {r.status !== "CONFIRMED" && r.status !== "PENDING" ? <p>{r.reason}</p> : <>
        <RecordAction label="Save booking" saved={saved} message="Appointment updated." request={data => {
          const slot = String(data.get("slot"));
          const preferredAt = slot === indiaTime(r.startAt || r.preferredAt) ? undefined : new Date(slot + "+05:30").toISOString();
          return { method: "PUT", path: path(r), body: { preferredAt, reason: data.get("reason"),
            collectionAddress: data.get("address") ?? undefined } };
        }}>
          <label className="w-full">Visit reason<textarea name="reason" maxLength={5000} defaultValue={r.reason} className={control} /></label>
          {r.collectionType === "HOME" && <label className="w-full">Collection address<input name="address" required defaultValue={r.collectionAddress} maxLength={2000} className={control} /></label>}
          <label>Appointment time (IST)<input name="slot" className={control} required type="datetime-local" defaultValue={indiaTime(r.startAt || r.preferredAt)} /></label>
        </RecordAction>
        {r.status === "PENDING" ? <>
          <RecordAction label="Approve appointment" saved={saved} message="Appointment confirmed."
            request={() => ({ path: path(r) + "/status", body: { status: "CONFIRMED" }, confirm: "Confirm this booking and notify the patient and doctor?" })} />
          <RecordAction label="Reject appointment" saved={saved} message="Appointment rejected."
            request={data => ({ path: path(r) + "/status", body: { status: "REJECTED", cancellationReason: data.get("reason") }, confirm: "Reject this booking and notify the patient?" })}>
            <label className="grow">Reason for rejection<input name="reason" className={control} required maxLength={5000} /></label>
          </RecordAction>
        </> : <RecordAction label="Mark completed" saved={saved} message="Appointment completed."
          request={() => ({ path: path(r) + "/status", body: { status: "COMPLETED" }, confirm: "Mark this appointment as completed?" })} />}
        <RecordAction label="Cancel appointment" saved={saved} message="Appointment cancelled." request={data => {
          const reason = String(data.get("reason")).trim();
          return { path: path(r) + "/cancel" + (reason ? "?reason=" + encodeURIComponent(reason) : ""), confirm: "Cancel this appointment?" };
        }}>
          <label className="grow">Cancellation reason (optional)<input name="reason" maxLength={5000} className={control} /></label>
        </RecordAction>
      </>}
    </>,
  };
  return <ResourceManager key={cfg.listPath} cfg={cfg} />;
}
