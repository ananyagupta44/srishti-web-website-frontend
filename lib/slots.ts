import { api, MOCK_AUTH } from "./api";
import { istTime } from "./format";

// slots are "HH:MM" in India time. iso maps each one to the exact UTC start the API expects when booking.
export interface DaySlots { date: string; slots: string[]; iso: Record<string, string> }

const TZ = "Asia/Kolkata";
const hhmm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const inTz = (date: string, t: string) => new Date(`${date}T${t}:00+05:30`).toISOString(); // India has no daylight saving

// Next `days` calendar dates in India time. Call it where the current date is allowed (a request or the browser).
export function nextDates(days: number): string[] {
  const f = new Intl.DateTimeFormat("en-CA", { timeZone: TZ });
  return Array.from({ length: days }, (_, i) => f.format(Date.now() + i * 86_400_000));
}

// Preview mode: Monday to Saturday, 10:00-13:00 and 16:00-18:00, with some slots "taken"
function mockDay(doctorId: number | string, date: string, i: number): DaySlots {
  const slots: string[] = [], iso: Record<string, string> = {};
  if (new Date(`${date}T00:00:00Z`).getUTCDay() !== 0) {
    const mins = [600, 630, 660, 690, 720, 750, 960, 990, 1020, 1050];
    mins.forEach((m, k) => {
      if ((Number(doctorId) + i + k) % 4 === 0) return;
      const t = hhmm(m);
      slots.push(t); iso[t] = inTz(date, t);
    });
  }
  return { date, slots, iso };
}

// GET /api/appointments/doctors/{id}/availability?date=  (PATIENT login required)
export async function getAvailability(doctorId: number | string, days = 10): Promise<DaySlots[]> {
  const dates = nextDates(days);
  if (MOCK_AUTH) {
    await new Promise(r => setTimeout(r, 400));
    return dates.map((d, i) => mockDay(doctorId, d, i));
  }
  return Promise.all(dates.map(async date => {
    try {
      const r = await api<{ availableSlots?: { startAt: string }[] }>(
        `/appointments/doctors/${encodeURIComponent(String(doctorId))}/availability?date=${date}&timeZone=${encodeURIComponent(TZ)}`);
      const slots: string[] = [], iso: Record<string, string> = {};
      for (const s of r.availableSlots ?? []) { const t = istTime(s.startAt); slots.push(t); iso[t] = s.startAt; }
      return { date, slots: slots.sort(), iso };
      } catch (e) {
      console.warn("Availability request failed for doctor", doctorId, date, e);
      return { date, slots: [], iso: {} };
    }
  }));
}