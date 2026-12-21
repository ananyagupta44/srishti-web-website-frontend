"use client";
import { useState } from "react";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty, useOptions } from "@/lib/admin";

interface Sch { id: number; doctorId: number; active: boolean; dayOfWeek: string; startTime: string; endTime: string; validFrom?: string | null; validUntil?: string | null; leaveDates?: string[]; blockedDates?: string[] }
const DAYS = ["MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY", "SUNDAY"].map(v => ({ value: v, label: pretty(v) }));
const dates = (s: string) => s.split(/[,\s]+/).filter(Boolean);
const hm = (t?: string) => (t ?? "").slice(0, 5);
const body = (v: Record<string, string>) => ({
  dayOfWeek: v.dayOfWeek, startTime: `${v.startTime}:00`, endTime: `${v.endTime}:00`,
  validFrom: v.validFrom || null, validUntil: v.validUntil || null, leaveDates: dates(v.leaveDates), blockedDates: dates(v.blockedDates),
});

export default function Page() {
  const doctors = useOptions("/doctors", d => { const u = d.user_id ?? d.userId; return u ? { value: u, label: d.name } : null; });
  const [uid, setUid] = useState("");

  const cfg: Config<Sch> = {
    title: "Schedules", subtitle: "Weekly hours for each doctor. Patients can only book inside these hours.", noun: "time block",
    listPath: uid ? `/doctor-schedules/doctor/${uid}` : "/doctor-schedules", idOf: r => r.id,
    isActive: r => r.active,
    toggle: (r, active) => ({ path: "/doctor-schedules/" + r.id + "/status?active=" + active }),
    columns: [
      { label: "Doctor", cell: r => doctors?.find(d => String(d.value) === String(r.doctorId))?.label ?? "#" + r.doctorId },
      { label: "Day", cell: r => pretty(r.dayOfWeek) },
      { label: "Hours", cell: r => `${hm(r.startTime)} to ${hm(r.endTime)}` },
      { label: "Valid", cell: r => (r.validFrom || r.validUntil ? `${r.validFrom ?? "…"} to ${r.validUntil ?? "ongoing"}` : "Always") },
      { label: "Days off", cell: r => [...(r.leaveDates ?? []), ...(r.blockedDates ?? [])].join(", ") || "—", className: "max-w-xs" },
    ],
    fields: [
      { key: "dayOfWeek", label: "Day", type: "select", required: true, options: DAYS },
      { key: "startTime", label: "Starts", type: "time", required: true },
      { key: "endTime", label: "Ends", type: "time", required: true },
      { key: "validFrom", label: "From date (optional)", type: "date" },
      { key: "validUntil", label: "Until date (optional)", type: "date" },
      { key: "leaveDates", label: "Doctor on leave (optional)", hint: "Dates separated by commas, like 2026-11-15, 2026-11-16" },
      { key: "blockedDates", label: "Hospital closed (optional)", hint: "Dates separated by commas" },
    ],
    toForm: r => ({ dayOfWeek: r?.dayOfWeek ?? "MONDAY", startTime: hm(r?.startTime) || "10:00", endTime: hm(r?.endTime) || "13:00", validFrom: r?.validFrom ?? "", validUntil: r?.validUntil ?? "", leaveDates: (r?.leaveDates ?? []).join(", "), blockedDates: (r?.blockedDates ?? []).join(", ") }),
    createPath: uid ? "/doctor-schedules" : undefined, toCreate: v => ({ doctorId: Number(uid), ...body(v) }),
    updatePath: r => `/doctor-schedules/${r.id}`, toUpdate: body,
    deletePath: r => `/doctor-schedules/${r.id}`,
  };

  return (
    <>
      <label className="mb-8 block max-w-md">
        <span className="mb-1 block text-sm text-navy-700">Doctor</span>
        <select value={uid} onChange={e => setUid(e.target.value)} className="w-full rounded-xl border border-navy-700/25 bg-white px-4 py-2.5 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200">
          <option value="">All doctors · Select one to add hours</option>
          {(doctors ?? []).map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
        {doctors && doctors.length === 0 && <span className="mt-1 block text-xs text-ink/55">No doctors with a login account yet. Link one under Doctors first.</span>}
      </label>
      <ResourceManager key={uid} cfg={cfg} />
    </>
  );
}