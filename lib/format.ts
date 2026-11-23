const asDate = (iso: string) => new Date(`${iso}T00:00:00Z`);

export const fmtWeekday = (iso: string) => asDate(iso).toLocaleDateString("en-US", { timeZone: "UTC", weekday: "short" });
export const fmtDay = (iso: string) => asDate(iso).toLocaleDateString("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });

export function fmtTime(t: string) {
  const [h, m] = t.split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}

const TZ = "Asia/Kolkata";
// The API sends UTC times. These show them in India time.
export const istDate = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: TZ }).format(new Date(iso)); // YYYY-MM-DD
export const istTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)); // HH:MM