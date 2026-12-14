"use client";
import { useCallback, useEffect, useState } from "react";
import { api, listOf } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toNursingRequest, type NursingRequest, type NursingStatus } from "@/lib/nursing";

const STATUS: Record<NursingStatus, { label: string; cls: string }> = {
  PENDING: { label: "Pending", cls: "bg-amber-100 text-amber-800" },
  CONFIRMED: { label: "Confirmed", cls: "bg-green-100 text-green-800" },
  COMPLETED: { label: "Completed", cls: "bg-navy-700/10 text-navy-700" },
  CANCELLED: { label: "Cancelled", cls: "bg-red-100 text-red-700" },
};
const SLOT: Record<string, string> = { MORNING: "Morning", AFTERNOON: "Afternoon", EVENING: "Evening" };

// "Your requests" for a logged-in user (GET /home-nursing-requests/my). Renders nothing if there are none.
export default function MyNursingRequests() {
  const { user } = useAuth();
  const [items, setItems] = useState<NursingRequest[]>([]);

  const load = useCallback(async () => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const raw = await api<unknown>("/home-nursing-requests/my");
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setItems(listOf<any>(raw).map(toNursingRequest));
    } catch { setItems([]); }
  }, []);

  useEffect(() => { if (user) load(); else setItems([]); }, [user, load]);
  useEffect(() => {
    window.addEventListener("nursing:sent", load);
    return () => window.removeEventListener("nursing:sent", load);
  }, [load]);

  if (!user || items.length === 0) return null;

  return (
    <section aria-labelledby="my-requests" className="bg-lilac-50 py-16">
      <div className="mx-auto max-w-7xl px-4">
        <h2 id="my-requests" className="font-display text-4xl font-bold text-navy-700 md:text-5xl">Your requests</h2>
        <ul className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {items.map(r => {
            const s = STATUS[r.status] ?? STATUS.PENDING;
            return (
              <li key={r.id} className="rounded-2xl bg-white p-5 ring-1 ring-navy-700/10">
                <div className="flex items-start justify-between gap-3">
                  <p className="font-display text-2xl font-bold leading-tight text-navy-700">{r.serviceName}</p>
                  <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${s.cls}`}>{s.label}</span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-ink/70">{r.address}</p>
                <p className="mt-3 text-sm text-ink/65">
                  {[r.preferredDate && new Date(r.preferredDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }), r.preferredTimeSlot && (SLOT[r.preferredTimeSlot] ?? r.preferredTimeSlot)].filter(Boolean).join(" · ") || "No preferred time"}
                </p>
                <p className="mt-1 text-xs text-ink/50">Reference #{r.id}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
