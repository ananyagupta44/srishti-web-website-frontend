"use client";
import { useEffect, useState } from "react";
import { CircleCheck, Send } from "@/components/icons";
import { Field, Icons } from "@/components/AuthShell";
import AppBanner from "@/components/AppBanner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { SERVICES } from "./services";

// This form only sends a request. Booking happens in the app.
// It posts to the same /enquiries API as the international form. Make sure your backend accepts this type,
// or change it to one it already has.
const ENQUIRY_TYPE = "HOME_NURSING";

const NOT_SURE = "Not sure yet";
const FOR_WHOM = ["Myself", "A family member"];
const FIELD_MAP: Record<string, string> = { patientName: "name", patientEmail: "email", patientPhone: "phone", message: "message", preferredDate: "date", treatmentInterest: "service" };

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }) {
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-semibold text-navy-700">{label}</span>
      <select value={value} onChange={onChange}
        className="w-full rounded-xl border border-navy-700/20 bg-white px-4 py-3 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200">
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </label>
  );
}

export default function NursingRequestForm({ minDate }: { minDate: string }) {
  const { user } = useAuth();
  const [f, setF] = useState({ name: "", email: "", phone: "", city: "", service: NOT_SURE, forWhom: FOR_WHOM[0], date: "", message: "" });
  const [hp, setHp] = useState(""); // honeypot: real people never fill this
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ id?: number | string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  const setSel = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => setF(p => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    if (!user) return;
    setF(p => ({ ...p, name: p.name || user.name, email: p.email || user.email, phone: p.phone || (user.phone ?? "") }));
  }, [user]);

  // Lets the service cards pre-select a service before scrolling to the form.
  useEffect(() => {
    const onService = (e: Event) => {
      const service = (e as CustomEvent<string>).detail;
      if (SERVICES.some(s => s.title === service)) setF(p => ({ ...p, service }));
    };
    window.addEventListener("nursing:service", onService);
    return () => window.removeEventListener("nursing:service", onService);
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (hp) { setSent({}); return; }
    const v: Record<string, string> = {};
    if (f.name.trim().length < 2) v.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) v.email = "Enter a valid email address.";
    if (!/^\+?[0-9]{10,15}$/.test(f.phone.replace(/[\s-]/g, ""))) v.phone = "Enter a valid phone number. We will call you on it.";
    if (f.city.trim().length < 2) v.city = "Tell us your city and area.";
    setErrs(v);
    if (Object.keys(v).length) return;

    // The details have no fields of their own in the API, so they travel inside the message.
    const message = [
      "[Home nursing request]",
      `Service: ${f.service}`,
      `Care is for: ${f.forWhom}`,
      `City / area: ${f.city.trim()}`,
      f.date ? `Needed from: ${f.date}` : "",
      f.message.trim() ? `Notes: ${f.message.trim()}` : "",
    ].filter(Boolean).join("\n");

    setBusy(true);
    try {
      const res = await api<{ id?: number } | null>("/enquiries", { method: "POST", body: JSON.stringify({
        patientId: user?.role === "PATIENT" ? Number(user.id) : undefined,
        patientName: f.name.trim(), patientEmail: f.email.trim(), patientPhone: f.phone.replace(/[\s-]/g, ""),
        enquiryType: ENQUIRY_TYPE, country: "India", message,
        treatmentInterest: f.service !== NOT_SURE ? f.service : undefined,
        preferredDate: f.date || undefined,
      }) });
      setSent({ id: res?.id });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(Object.fromEntries(Object.entries(err.fields).map(([k, m]) => [FIELD_MAP[k] ?? k, m])));
      else setError(err instanceof ApiError && err.status === 429 ? "Too many messages. Please wait a minute and try again." : "We could not send your request. Please try again, or call us.");
    } finally { setBusy(false); }
  }

  if (sent) {
    return (
      <div role="status" className="animate-rise rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-navy-700/5">
        <CircleCheck size={56} aria-hidden="true" className="mx-auto text-lilac-600" />
        <h3 className="mt-4 font-display text-5xl font-bold text-navy-700">Request received</h3>
        {sent.id != null && <p className="mt-1 text-sm text-ink/60">Reference #{sent.id}</p>}
        <p className="mx-auto mt-3 max-w-sm text-ink/75">Thank you. Our team will call you on {f.phone.trim() || "your number"}.</p>
        <AppBanner variant="bookDone" className="mt-6 text-left" />
        <button onClick={() => { setSent(null); setF(p => ({ ...p, message: "", date: "", service: NOT_SURE })); }} className="mt-6 rounded-full border-2 border-navy-700 px-7 py-2.5 font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Send another request</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="relative rounded-3xl bg-white p-7 shadow-xl ring-1 ring-navy-700/5 md:p-9">
      <AppBanner variant="booking" className="mb-7" />
      <h3 className="font-display text-4xl font-bold text-navy-700">Request home nursing</h3>
      <p className="mb-6 mt-1 text-ink/70">Tell us what you need. We will call you back. You do not need an account.</p>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Full name" icon={Icons.user} autoComplete="name" value={f.name} onChange={set("name")} error={errs.name} />
        <Field label="Phone" type="tel" icon={Icons.phone} autoComplete="tel" placeholder="+91 98765 43210" value={f.phone} onChange={set("phone")} error={errs.phone} />
        <Field label="Email" type="email" icon={Icons.mail} autoComplete="email" value={f.email} onChange={set("email")} error={errs.email} />
        <Field label="City and area" autoComplete="address-level2" value={f.city} onChange={set("city")} error={errs.city} />
        <SelectField label="Service needed" value={f.service} onChange={setSel("service")} options={[NOT_SURE, ...SERVICES.map(s => s.title)]} />
        <SelectField label="Care is for" value={f.forWhom} onChange={setSel("forWhom")} options={FOR_WHOM} />
        <Field label="Needed from (optional)" type="date" min={minDate} value={f.date} onChange={set("date")} error={errs.date} />
      </div>

      <label className="mb-4 block">
        <span className="mb-1 block text-sm font-semibold text-navy-700">Anything we should know (optional)</span>
        <textarea rows={4} value={f.message} onChange={set("message")} maxLength={600} placeholder="For example: recent surgery, medicines, how many hours a day."
          className="w-full rounded-xl border border-navy-700/20 bg-lilac-50/50 px-4 py-3 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200" />
      </label>

      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label></div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{error}</p>}
      <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-3.5 font-semibold text-white shadow-lg shadow-navy-700/25 transition hover:bg-navy-900 disabled:opacity-60">
        {busy ? "Sending…" : <>Send request <Send size={18} aria-hidden="true" /></>}
      </button>
      <p className="mt-3 text-center text-xs text-ink/60">We use your details only to reply to this request.</p>
    </form>
  );
}
