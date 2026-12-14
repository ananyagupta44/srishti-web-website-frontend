"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { CircleCheck, Send } from "@/components/icons";
import { Field } from "@/components/AuthShell";
import AppBanner from "@/components/AppBanner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { NursingService } from "@/lib/nursing";

// Sends POST /home-nursing-requests. The backend needs a logged-in user, so logged-out visitors are asked to log in.
const SLOTS = [
  { value: "", label: "No preference" },
  { value: "MORNING", label: "Morning" },
  { value: "AFTERNOON", label: "Afternoon" },
  { value: "EVENING", label: "Evening" },
];
const FIELD_MAP: Record<string, string> = { serviceId: "serviceId", address: "address", preferredDate: "date", preferredTimeSlot: "slot" };

function SelectField({ label, value, onChange, error, children }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; error?: string; children: React.ReactNode }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-semibold text-navy-700">{label}</span>
      <select value={value} onChange={onChange} aria-invalid={!!error}
        className="w-full rounded-xl border border-navy-700/20 bg-white px-4 py-3 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200 aria-[invalid=true]:border-red-600">{children}</select>
      {error && <span role="alert" className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}

export default function NursingRequestForm({ services, minDate }: { services: NursingService[]; minDate: string }) {
  const { user, loading } = useAuth();
  const [f, setF] = useState({ serviceId: "", address: "", date: "", slot: "" });
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ id?: number | string } | null>(null);

  // Lets the service cards pre-select a service before scrolling to the form.
  useEffect(() => {
    const onService = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      if (services.some(s => String(s.id) === id)) setF(p => ({ ...p, serviceId: id }));
    };
    window.addEventListener("nursing:service", onService);
    return () => window.removeEventListener("nursing:service", onService);
  }, [services]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const v: Record<string, string> = {};
    if (!f.serviceId) v.serviceId = "Choose a service.";
    if (f.address.trim().length < 10) v.address = "Enter the full address where care is needed.";
    setErrs(v);
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      const res = await api<{ id?: number } | null>("/home-nursing-requests", { method: "POST", body: JSON.stringify({
        serviceId: Number(f.serviceId), address: f.address.trim(),
        preferredDate: f.date || undefined, preferredTimeSlot: f.slot || undefined,
      }) });
      setSent({ id: res?.id });
      window.dispatchEvent(new Event("nursing:sent"));
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(Object.fromEntries(Object.entries(err.fields).map(([k, m]) => [FIELD_MAP[k] ?? k, m])));
      else if (err instanceof ApiError && (err.status === 401 || err.status === 403)) setError("Please log in again to send your request.");
      else setError(err instanceof ApiError && err.status === 429 ? "Too many requests. Please wait a minute and try again." : "We could not send your request. Please try again, or call us.");
    } finally { setBusy(false); }
  }

  if (sent) {
    return (
      <div role="status" className="animate-rise rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-navy-700/5">
        <CircleCheck size={56} aria-hidden="true" className="mx-auto text-lilac-600" />
        <h3 className="mt-4 font-display text-5xl font-bold text-navy-700">Request received</h3>
        {sent.id != null && <p className="mt-1 text-sm text-ink/60">Reference #{sent.id}</p>}
        <p className="mx-auto mt-3 max-w-sm text-ink/75">Thank you. Our team will review it. You can see its status below and in the Srishti app.</p>
        <AppBanner variant="bookDone" className="mt-6 text-left" />
        <button onClick={() => { setSent(null); setF({ serviceId: "", address: "", date: "", slot: "" }); }} className="mt-6 rounded-full border-2 border-navy-700 px-7 py-2.5 font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Send another request</button>
      </div>
    );
  }

  return (
    <div className="relative rounded-3xl bg-white p-7 shadow-xl ring-1 ring-navy-700/5 md:p-9">
      <AppBanner variant="booking" className="mb-7" />
      <h3 className="font-display text-4xl font-bold text-navy-700">Request home nursing</h3>

      {loading ? (
        <p className="mt-6 text-ink/60">Loading…</p>
      ) : !user ? (
        <div className="mt-4">
          <p className="text-ink/75">Home nursing requests are linked to your Srishti account, so our team can reach you and you can follow the status.</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/login" className="rounded-full bg-navy-700 px-8 py-3 font-semibold text-white hover:bg-navy-900">Log in</Link>
            <Link href="/register" className="rounded-full border-2 border-navy-700 px-8 py-3 font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Register</Link>
          </div>
        </div>
      ) : services.length === 0 ? (
        <p className="mt-4 rounded-xl bg-lilac-50 p-4 text-ink/75">Home nursing services will be available to request soon. Please call us in the meantime.</p>
      ) : (
        <form onSubmit={onSubmit} noValidate>
          <p className="mb-6 mt-1 text-ink/70">Tell us what you need and where. We will review your request.</p>
          <SelectField label="Service needed" value={f.serviceId} onChange={e => setF(p => ({ ...p, serviceId: e.target.value }))} error={errs.serviceId}>
            <option value="">Choose a service</option>
            {services.map(s => <option key={s.id} value={String(s.id)}>{s.name}</option>)}
          </SelectField>

          <label className="mb-4 block">
            <span className="mb-1 block text-sm font-semibold text-navy-700">Address for the visit</span>
            <textarea rows={3} maxLength={500} value={f.address} onChange={e => setF(p => ({ ...p, address: e.target.value }))} aria-invalid={!!errs.address}
              placeholder="House number, street, area, city"
              className="w-full rounded-xl border border-navy-700/20 bg-lilac-50/50 px-4 py-3 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200 aria-[invalid=true]:border-red-600" />
            {errs.address && <span role="alert" className="mt-1 block text-sm text-red-700">{errs.address}</span>}
          </label>

          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label="Preferred date (optional)" type="date" min={minDate} value={f.date} onChange={e => setF(p => ({ ...p, date: e.target.value }))} error={errs.date} />
            <SelectField label="Preferred time (optional)" value={f.slot} onChange={e => setF(p => ({ ...p, slot: e.target.value }))} error={errs.slot}>
              {SLOTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
            </SelectField>
          </div>

          {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
          <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-3.5 font-semibold text-white shadow-lg shadow-navy-700/25 transition hover:bg-navy-900 disabled:opacity-60">
            {busy ? "Sending…" : <>Send request <Send size={18} aria-hidden="true" /></>}
          </button>
          <p className="mt-3 text-center text-xs text-ink/60">This sends a request only. It does not book a visit.</p>
        </form>
      )}
    </div>
  );
}
