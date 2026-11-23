"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Building2, CalendarX, ChevronRight, Lock, Phone } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { fmtDay, fmtTime, fmtWeekday } from "@/lib/format";
import { getAvailability, type DaySlots } from "@/lib/slots";

// doctorId is the doctor profile id (used in links). userId is the doctor's login account id,
// which is what the slots and booking endpoints expect.
export default function DoctorBooking({ doctorId, userId, departmentId }: {
  doctorId: number | string; userId?: number | string; departmentId?: number | string;
}) {
  const { user, loading } = useAuth();
  const uid = user?.id;
  const isPatient = user?.role === "PATIENT";
  const [days, setDays] = useState<DaySlots[] | null>(null);
  const [di, setDi] = useState(0);
  const [time, setTime] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (uid == null || !isPatient || userId == null) { setDays(null); return; }
    let off = false;
    getAvailability(userId)
      .then(r => { if (!off) { setDays(r); setDi(Math.max(0, r.findIndex(d => d.slots.length > 0))); } })
      .catch(() => { if (!off) setDays([]); });
    return () => { off = true; };
  }, [userId, uid, isPatient]);

  if (userId == null) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-xl ring-1 ring-navy-700/10">
        <p className="font-display text-2xl text-navy-700">Online booking is not available for this doctor yet</p>
        <a href="tel:+911414390000" className="mt-4 inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-2.5 text-white"><Phone size={16} aria-hidden="true" /> Call to book</a>
      </div>
    );
  }

  const next = encodeURIComponent(`/doctors/${doctorId}`);
  const day = days?.[di];
  const anySlots = days?.some(d => d.slots.length > 0);
  const href = day && time
    ? `/appointments/new?doctor=${doctorId}${departmentId ? `&department=${departmentId}` : ""}&date=${day.date}&time=${time}`
    : "";

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-navy-700/10">
      <div className="bg-navy-700 px-6 py-4 text-center font-display text-2xl text-white">In-hospital appointment</div>

      {loading || (user && isPatient && !days) ? (
        <div role="status" aria-label="Loading available times" className="space-y-3 p-6">
          <div className="h-16 animate-pulse rounded-xl bg-lilac-50" /><div className="h-24 animate-pulse rounded-xl bg-lilac-50" />
        </div>
      ) : !user ? (
        <div className="p-8 text-center">
          <Lock size={40} strokeWidth={1.5} aria-hidden="true" className="mx-auto text-lilac-600" />
          <p className="mt-3 font-display text-2xl text-navy-700">Log in to see available times</p>
          <p className="mt-1 text-sm text-ink/70">It takes a minute. We only need your mobile number.</p>
          <Link href={`/login?next=${next}`} className="mt-5 inline-block rounded-full bg-navy-700 px-7 py-3 text-white hover:bg-navy-900">Log in</Link>
          <p className="mt-3 text-sm"><Link href={`/register?next=${next}`} className="text-navy-700 underline">New here? Create an account</Link></p>
        </div>
      ) : !isPatient ? (
        <p className="p-8 text-center text-ink/70">Online booking is available to patient accounts.</p>
      ) : !anySlots ? (
        <div className="p-8 text-center">
          <CalendarX size={40} strokeWidth={1.5} aria-hidden="true" className="mx-auto text-lilac-600" />
          <p className="mt-3 font-display text-2xl text-navy-700">No slots to show right now</p>
          <p className="mt-1 text-sm text-ink/70">There are no open slots in the next 10 days, or they could not be loaded.</p>
          <a href="tel:+911414390000" className="mt-5 inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-2.5 text-white hover:bg-navy-900">
            <Phone size={16} aria-hidden="true" /> Call to book
          </a>
        </div>
      ) : (
        <>
          <div className="relative border-b border-navy-700/10">
            <div ref={strip} role="tablist" aria-label="Choose a date" className="flex overflow-x-auto pr-12 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {days!.map((d, i) => (
                <button key={d.date} role="tab" aria-selected={i === di} onClick={() => { setDi(i); setTime(null); }}
                  className={`min-w-[104px] shrink-0 border-b-4 px-3 py-3 text-center transition-colors ${i === di ? "border-lilac-500 text-lilac-600" : "border-transparent text-ink/80 hover:bg-lilac-50"}`}>
                  <span className="block text-xs">{fmtWeekday(d.date)}</span>
                  <span className="block font-medium">{fmtDay(d.date)}</span>
                  <span className={`block text-xs ${d.slots.length ? "text-emerald-700" : "text-ink/50"}`}>{d.slots.length ? `${d.slots.length} slots` : "No slots"}</span>
                </button>
              ))}
            </div>
            <button onClick={() => strip.current?.scrollBy({ left: 220, behavior: "smooth" })} aria-label="Show later dates"
              className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-lilac-600 shadow ring-1 ring-navy-700/10 hover:bg-lilac-50">
              <ChevronRight size={18} strokeWidth={2.5} aria-hidden="true" />
            </button>
          </div>

          <div className="p-5">
            <div className="flex items-center gap-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy-700/10 text-navy-700"><Building2 size={22} strokeWidth={1.7} aria-hidden="true" /></span>
              <div>
                <p className="font-display text-2xl leading-tight text-navy-700">Srishti Hospital, Jagatpura</p>
                <p className="text-sm text-ink/70" aria-live="polite">{day!.slots.length} {day!.slots.length === 1 ? "slot" : "slots"} available on {fmtDay(day!.date)}</p>
              </div>
            </div>

            {day!.slots.length === 0 ? (
              <p className="mt-5 rounded-xl bg-lilac-50 p-4 text-sm text-ink/70">No slots on this day. Choose another date.</p>
            ) : (
              <ul className="mt-5 grid max-h-56 grid-cols-3 gap-2 overflow-y-auto pr-1">
                {day!.slots.map(t => (
                  <li key={t}>
                    <button onClick={() => setTime(t)} aria-pressed={time === t}
                      className={`w-full rounded-lg border px-2 py-2 text-sm transition ${time === t ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/20 text-navy-700 hover:border-lilac-600 hover:bg-lilac-50"}`}>
                      {fmtTime(t)}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {href ? (
              <Link href={href} className="mt-5 block rounded-full bg-navy-700 py-3 text-center text-white hover:bg-navy-900">Book {fmtDay(day!.date)} at {fmtTime(time!)}</Link>
            ) : (
              <button disabled className="mt-5 block w-full rounded-full bg-navy-700/30 py-3 text-center text-white">Select a time slot</button>
            )}
          </div>
        </>
      )}
    </div>
  );
}