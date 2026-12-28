import { api, listOf, MOCK_AUTH } from "./api";

export interface Appointment {
  patientId?: number | string; patientName?: string;
  id: number | string; kind: "DOCTOR" | "TEST" | "TREATMENT"; status: string; title: string;
  start?: string; end?: string; reason?: string; address?: string; cancellationReason?: string;
}

const KIND: Record<string, Appointment["kind"]> = { DOCTOR: "DOCTOR", TEST: "TEST", TREATMENT: "TREATMENT" };

/* eslint-disable @typescript-eslint/no-explicit-any */
// Matches AppointmentResponse in the API spec. start and end are UTC times.
function toAppointment(r: Record<string, any>): Appointment {
  const type = String(r.type ?? "DOCTOR").toUpperCase();
  const kind = KIND[type] ?? (r.doctorId ? "DOCTOR" : "TEST");
  return {
    id: r.id, kind, status: String(r.status ?? "CONFIRMED").toUpperCase(),
    patientId: r.patientId, patientName: r.patientName,
    title: (kind === "DOCTOR" ? r.doctorName ?? r.serviceName : r.serviceName ?? r.doctorName) ?? "Appointment",
    start: r.startAt ?? r.preferredAt, end: r.endAt, reason: r.reason || undefined,
    address: r.collectionAddress || undefined, cancellationReason: r.cancellationReason || undefined,
  };
}

// Sample data for design preview, dated relative to today
function mockAppointments(): Appointment[] {
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
  const at = (days: number, hm: string) => new Date(`${ist.format(Date.now() + days * 86_400_000)}T${hm}:00+05:30`).toISOString();
  return [
    { id: 1, kind: "DOCTOR", status: "CONFIRMED", title: "Dr. Meera Sharma", start: at(3, "10:30"), end: at(3, "10:45"), reason: "Routine antenatal check-up" },
    { id: 2, kind: "TEST", status: "CONFIRMED", title: "Complete Blood Count (CBC)", start: at(5, "08:00") },
    { id: 3, kind: "TEST", status: "CONFIRMED", title: "Thyroid Function Test", start: at(7, "09:00"), address: "12 Garden Colony, Jagatpura, Jaipur" },
    { id: 4, kind: "DOCTOR", status: "COMPLETED", title: "Dr. Anjali Rathore", start: at(-14, "16:00"), end: at(-14, "16:15") },
    { id: 5, kind: "DOCTOR", status: "CANCELLED", title: "Dr. Kavita Joshi", start: at(-6, "11:00"), cancellationReason: "Unable to attend" },
    { id: 6, kind: "TEST", status: "COMPLETED", title: "Vitamin D3", start: at(-20, "09:00") },
  ];
}

// GET /api/appointments/my
export async function loadAppointments(): Promise<Appointment[]> {
  if (MOCK_AUTH) return mockAppointments();
  return listOf<Record<string, unknown>>(await api("/appointments/my")).map(toAppointment);
}

// PATCH /api/appointments/{id}/cancel?reason=
export async function cancelAppointment(id: number | string, reason?: string) {
  await api(`/appointments/${encodeURIComponent(String(id))}/cancel${reason ? `?reason=${encodeURIComponent(reason)}` : ""}`, { method: "PATCH" });
}
