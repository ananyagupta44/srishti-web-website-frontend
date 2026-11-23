"use client";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Ban, CalendarPlus, CalendarX, Check, CircleCheck, Clock, FlaskConical, HeartPulse, House, MapPin, Stethoscope, type LucideIcon } from "lucide-react";
import { ApiError } from "@/lib/api";
import { cancelAppointment, loadAppointments, type Appointment } from "@/lib/appointments";
import { fmtDay, fmtTime, fmtWeekday, istDate, istTime } from "@/lib/format";

// The API has three statuses: CONFIRMED, COMPLETED and CANCELLED
const STATUS: Record<string, { label: string; cls: string; icon: LucideIcon }> = {
  CONFIRMED: { label: "Confirmed", cls: "bg-emerald-100 text-emerald-900", icon: CircleCheck },
  COMPLETED: { label: "Completed", cls: "bg-lilac-200 text-navy-700", icon: Check },
  CANCELLED: { label: "Cancelled", cls: "bg-slate-200 text-slate-700", icon: Ban },
};
const TYPE: Record<Appointment["kind"], { label: string; icon: LucideIcon }> = {
  DOCTOR: { label: "Doctor visit", icon: Stethoscope },
  TEST: { label: "Test", icon: FlaskConical },
  TREATMENT: { label: "Treatment", icon: HeartPulse },
};
const OPEN = ["CONFIRMED"];
const dateOf = (a: Appointment) => (a.start ? istDate(a.start) : "");
const timeOf = (a: Appointment) => (a.start ? istTime(a.start) : "");

function DateBlock({ date, muted }: { date: string; muted: boolean }) {
  if (!date) return <div aria-hidden="true" className="flex h-[92px] w-[76px] shrink-0 items-center justify-center rounded-xl bg-lilac-50 text-ink/40">—</div>;
  const month = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short" });
  return (
    <div aria-hidden="true" className={`w-[76px] shrink-0 self-start overflow-hidden rounded-xl border text-center ${muted ? "border-navy-700/15 text-ink/60" : "border-navy-700 text-navy-700"}`}>
      <span className={`block py-1 text-[11px] font-semibold uppercase tracking-widest ${muted ? "bg-slate-200 text-slate-700" : "bg-lilac-500 text-navy-900"}`}>{month}</span>
      <span className="block pt-2 font-display text-4xl font-bold leading-none">{Number(date.slice(8))}</span>
      <span className="block pb-2 text-xs">{fmtWeekday(date)}</span>
    </div>
  );
}

function Card({ a, past, featured, confirming, busy, error, reason, onReason, onAskCancel, onKeep, onCancel }: {
  a: Appointment; past: boolean; featured: boolean; confirming: boolean; busy: boolean; error?: string; reason: string;
  onReason: (v: string) => void; onAskCancel: () => void; onKeep: () => void; onCancel: () => void;
}) {
  const st = STATUS[a.status] ?? { label: a.status.toLowerCase(), cls: "bg-slate-200 text-slate-700", icon: Clock };
  const ty = TYPE[a.kind];
  const d = dateOf(a);
  const when = d ? `${fmtWeekday(d)}, ${fmtDay(d)} at ${fmtTime(timeOf(a))}` : "Date to be confirmed";
  const canCancel = !past && OPEN.includes(a.status);

  return (
    <article className={`rounded-2xl bg-white ring-1 ${featured ? "ring-2 ring-lilac-500" : "ring-navy-700/10"}`}>
      <div className="flex gap-5 p-5">
        <DateBlock date={d} muted={past} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {featured && <span className="rounded-full bg-navy-700 px-3 py-1 text-xs font-semibold text-white">Next up</span>}
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-700/20 px-3 py-1 text-xs font-semibold text-navy-700">
              <ty.icon size={14} aria-hidden="true" /> {ty.label}
            </span>
            <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${st.cls}`}>
              <st.icon size={14} aria-hidden="true" /> {st.label}
            </span>
          </div>
          <h3 className="mt-2 font-display text-3xl font-bold leading-tight text-navy-700">{a.title}</h3>
          <p className="mt-1 text-ink/80">{when}</p>
          <p className="mt-1 flex items-start gap-2 text-sm text-ink/70">
            {a.address ? <House size={16} aria-hidden="true" className="mt-0.5 shrink-0" /> : <MapPin size={16} aria-hidden="true" className="mt-0.5 shrink-0" />}
            {a.address ? `Home collection: ${a.address}` : "Srishti Hospital, Jagatpura, Jaipur"}
          </p>
          {a.reason && <p className="mt-2 line-clamp-2 text-sm text-ink/60">“{a.reason}”</p>}
          {a.status === "CANCELLED" && a.cancellationReason && <p className="mt-2 text-sm text-ink/60">Reason for cancelling: {a.cancellationReason}</p>}
        </div>
        {canCancel && !confirming && (
          <button onClick={onAskCancel} className="h-fit shrink-0 rounded-full border-2 border-navy-700/25 px-4 py-1.5 text-sm font-semibold text-navy-700 transition-colors hover:border-red-700 hover:text-red-700">Cancel</button>
        )}
      </div>

      {confirming && (
        <div className="rounded-b-2xl border-t border-navy-700/10 bg-lilac-50 p-5">
          <p className="font-semibold text-navy-700">Cancel this {a.kind === "DOCTOR" ? "appointment" : "booking"}?</p>
          <label className="mt-3 block">
            <span className="sr-only">Reason for cancelling (optional)</span>
            <input autoFocus value={reason} onChange={e => onReason(e.target.value)} maxLength={200} placeholder="Reason (optional)"
              className="w-full rounded-xl border border-navy-700/20 bg-white px-4 py-2.5 outline-none focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200" />
          </label>
          {error && <p role="alert" className="mt-3 text-sm font-medium text-red-700">{error}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <button onClick={onKeep} disabled={busy} className="rounded-full border-2 border-navy-700 px-5 py-2 text-sm font-semibold text-navy-700 hover:bg-navy-700 hover:text-white disabled:opacity-60">Keep it</button>
            <button onClick={onCancel} disabled={busy} className="rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60">{busy ? "Cancelling…" : "Yes, cancel"}</button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function AppointmentsView() {
  const [items, setItems] = useState<Appointment[] | null>(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [cardError, setCardError] = useState<Record<string, string>>({});
  const [notice, setNotice] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let off = false;
    setItems(null); setError("");
    loadAppointments()
      .then(r => { if (!off) setItems(r); })
      .catch(() => { if (!off) setError("We could not load your appointments."); });
    return () => { off = true; };
  }, [attempt]);

  const { upcoming, past } = useMemo(() => {
    if (!items) return { upcoming: [] as Appointment[], past: [] as Appointment[] };
    const now = Date.now();
    const up: Appointment[] = [], pa: Appointment[] = [];
    for (const a of items) {
      const future = !a.start || new Date(a.start).getTime() >= now;
      (OPEN.includes(a.status) && future ? up : pa).push(a);
    }
    up.sort((a, b) => (a.start ?? "").localeCompare(b.start ?? ""));
    pa.sort((a, b) => (b.start ?? "").localeCompare(a.start ?? ""));
    return { upcoming: up, past: pa };
  }, [items]);

  async function doCancel(a: Appointment) {
    const id = String(a.id);
    setBusyId(id); setCardError(c => ({ ...c, [id]: "" }));
    try {
      await cancelAppointment(a.id, reason.trim() || undefined);
      setItems(list => list?.map(x => (x.id === a.id ? { ...x, status: "CANCELLED", cancellationReason: reason.trim() || undefined } : x)) ?? null);
      setConfirming(null); setReason(""); setNotice(`Cancelled: ${a.title}.`);
    } catch (e) {
      setCardError(c => ({ ...c, [id]: e instanceof ApiError ? e.message : "We could not cancel this. Please try again, or call us." }));
    } finally { setBusyId(null); }
  }

  const list = tab === "upcoming" ? upcoming : past;
  const tabBtn = (t: "upcoming" | "past", label: string, n?: number) => (
    <button role="tab" aria-selected={tab === t} onClick={() => setTab(t)}
      className={`border-b-4 pb-3 font-display text-2xl font-bold transition-colors ${tab === t ? "border-lilac-500 text-navy-700" : "border-transparent text-ink/50 hover:text-navy-700"}`}>
      {label}{n != null && <span className="ml-2 text-base font-semibold text-lilac-600">{n}</span>}
    </button>
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-5xl font-bold leading-none text-navy-700">My appointments</h1>
          <p className="mt-2 text-ink/70">Your bookings and visits in one place.</p>
        </div>
        <Link href="/appointments/new" className="inline-flex items-center gap-2 rounded-full bg-navy-700 px-6 py-3 font-semibold text-white transition-colors hover:bg-navy-900">
          <CalendarPlus size={18} aria-hidden="true" /> Book new
        </Link>
      </div>

      {notice && (
        <p role="status" className="mt-6 flex items-center justify-between gap-4 rounded-xl bg-white px-5 py-3 font-medium text-navy-700 ring-1 ring-navy-700/10">
          {notice}
          <button onClick={() => setNotice("")} className="text-sm font-semibold underline">Dismiss</button>
        </p>
      )}

      <div role="tablist" aria-label="Appointments" className="mt-8 flex gap-8 border-b border-navy-700/15">
        {tabBtn("upcoming", "Upcoming", items ? upcoming.length : undefined)}
        {tabBtn("past", "Past", items ? past.length : undefined)}
      </div>

      <div role="tabpanel" className="mt-6 space-y-4">
        {error ? (
          <div role="alert" className="rounded-2xl bg-white p-8 text-center ring-1 ring-navy-700/10">
            <p className="font-display text-3xl font-bold text-navy-700">{error}</p>
            <button onClick={() => setAttempt(n => n + 1)} className="mt-4 rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900">Try again</button>
          </div>
        ) : !items ? (
          <div role="status" aria-label="Loading appointments" className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />)}
          </div>
        ) : list.length === 0 ? (
          <div className="rounded-2xl bg-white p-10 text-center ring-1 ring-navy-700/10">
            <CalendarX size={44} strokeWidth={1.5} aria-hidden="true" className="mx-auto text-lilac-600" />
            <p className="mt-3 font-display text-3xl font-bold text-navy-700">{tab === "upcoming" ? "No upcoming appointments" : "Nothing here yet"}</p>
            <p className="mt-1 text-ink/70">{tab === "upcoming" ? "Book a visit or a test." : "Completed and cancelled visits will appear here."}</p>
            {tab === "upcoming" && <Link href="/appointments/new" className="mt-5 inline-block rounded-full bg-navy-700 px-7 py-3 font-semibold text-white hover:bg-navy-900">Book an appointment</Link>}
          </div>
        ) : (
          list.map((a, i) => {
            const id = String(a.id);
            return (
              <Card key={id} a={a} past={tab === "past"} featured={tab === "upcoming" && i === 0}
                confirming={confirming === id} busy={busyId === id} error={cardError[id]} reason={reason}
                onReason={setReason} onAskCancel={() => { setConfirming(id); setReason(""); }}
                onKeep={() => setConfirming(null)} onCancel={() => doCancel(a)} />
            );
          })
        )}
      </div>
    </>
  );
}