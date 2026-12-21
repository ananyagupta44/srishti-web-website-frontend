"use client";
import { useCare } from "./language";
import { useEffect, useState } from "react";
import { Calculator, CalendarDays, CircleCheck, CircleHelp, ClipboardCheck, Phone, Send, Stethoscope, type IconType } from "@/components/icons";
import { Field, Icons } from "@/components/AuthShell";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { Dept } from "@/lib/data";
import AppBanner from "@/components/AppBanner";

const TYPES: { id: string; label: string; icon: IconType; hint: string }[] = [
  { id: "TREATMENT", label: "Treatment enquiry", icon: Stethoscope, hint: "Tell us about the treatment you are considering." },
  { id: "ESTIMATE", label: "Get an estimate", icon: Calculator, hint: "Describe your condition and what you would like an estimate for." },
  { id: "SECOND_OPINION", label: "Second opinion", icon: ClipboardCheck, hint: "Describe your diagnosis and what you would like reviewed." },
  { id: "APPOINTMENT", label: "Plan an appointment", icon: CalendarDays, hint: "Which doctor or speciality, and when you hope to visit." },
  { id: "GENERAL", label: "General question", icon: CircleHelp, hint: "Ask us anything about the hospital." },
  { id: "CONTACT", label: "Please contact me", icon: Phone, hint: "Tell us the best time and what it is about." },
];
const COUNTRIES = ["India", "Afghanistan", "Bahrain", "Bangladesh", "Bhutan", "Canada", "Democratic Republic of the Congo", "Ethiopia", "Iraq", "Kenya", "Kuwait", "Maldives", "Nepal", "Nigeria", "Oman", "Qatar", "Saudi Arabia", "Somalia", "Sri Lanka", "Sudan", "Syria", "Tanzania", "Uganda", "United Arab Emirates", "United Kingdom", "United States", "Yemen", "Zambia"];

// Options for the "Get an estimate" section
const ROOMS = ["Not sure yet", "General ward", "Super deluxe room", "Suite room"];
const COMPANIONS = ["Travelling alone", "1 companion", "2 companions", "3 or more"];
const REPORTS = ["I will share them later", "I have reports ready", "I do not have reports yet"];

// The API reports errors under its own field names. Map them to this form's.
const FIELD_MAP: Record<string, string> = { patientName: "name", patientEmail: "email", patientPhone: "phone", country: "country", message: "message", preferredDate: "date", treatmentInterest: "interest" };

function SelectField({ label, value, onChange, options }: { label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: string[] }) {
  const { tr } = useCare();
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-semibold text-navy-700">{label}</span>
      <select value={value} onChange={onChange}
        className="w-full rounded-xl border border-navy-700/20 bg-white px-4 py-3 outline-none transition focus:border-lilac-600 focus:ring-4 focus:ring-lilac-200">
        {options.map(o => <option key={o} value={o}>{tr(o)}</option>)}
      </select>
    </label>
  );
}

export default function EnquiryForm({ departments, minDate }: { departments: Dept[]; minDate: string }) {
  const { tr } = useCare();
  const { user } = useAuth();
  const [draft, setF] = useState({ kind: "TREATMENT", name: null as string | null, email: null as string | null, phone: null as string | null, country: "", interest: "", date: "", message: "", diagnosis: "", room: ROOMS[0], companions: COMPANIONS[0], reports: REPORTS[0] });
  const f = {
    ...draft,
    name: draft.name ?? user?.name ?? "",
    email: draft.email ?? user?.email ?? "",
    phone: draft.phone ?? user?.phone ?? "",
  };
  const [hp, setHp] = useState(""); // honeypot: real people never fill this
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{ id?: number | string } | null>(null);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF(p => ({ ...p, [k]: e.target.value }));
  const setSel = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLSelectElement>) => setF(p => ({ ...p, [k]: e.target.value }));


  // Lets the service tiles pre-select an enquiry type before scrolling to the form.
  useEffect(() => {
    const onKind = (e: Event) => {
      const kind = (e as CustomEvent<string>).detail;
      if (TYPES.some(t => t.id === kind)) setF(p => ({ ...p, kind }));
    };
    const onCountry = (event: Event) => {
      const country = (event as CustomEvent<string>).detail;
      setF(p => ({ ...p, country }));
    };
    window.addEventListener("enquiry:kind", onKind);
    window.addEventListener("enquiry:country", onCountry);
    return () => {
      window.removeEventListener("enquiry:kind", onKind);
      window.removeEventListener("enquiry:country", onCountry);
    };
  }, []);

  const type = TYPES.find(t => t.id === f.kind)!;
  const isEstimate = f.kind === "ESTIMATE";
  const showInterest = ["TREATMENT", "ESTIMATE", "SECOND_OPINION", "APPOINTMENT"].includes(f.kind);
  const showDate = f.kind !== "GENERAL";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (hp) { setSent({}); return; }
    const v: Record<string, string> = {};
    if (f.name.trim().length < 2) v.name = "Enter your full name.";
    if (!/^\S+@\S+\.\S+$/.test(f.email.trim())) v.email = "Enter a valid email address.";
    if (f.phone.trim() && !/^\+?[0-9]{10,15}$/.test(f.phone.replace(/[\s-]/g, ""))) v.phone = "Enter a valid number with your country code.";
    if (f.country.trim().length < 2) v.country = "Tell us which country you are in.";
    if (isEstimate && f.interest.trim().length < 2) v.interest = "Tell us which treatment or speciality you want an estimate for.";
    if (f.message.trim().length < 10) v.message = "Please write a short message (at least 10 characters).";
    setErrs(v);
    if (Object.keys(v).length) return;

    // The estimate details have no fields of their own in the API, so they travel inside the message.
    const extra = isEstimate
      ? `\nDiagnosis: ${f.diagnosis.trim() || "not given"}\nRoom: ${f.room}\nTravelling with: ${f.companions}\nReports: ${f.reports}`
      : "";

    setBusy(true);
    try {
      const res = await api<{ id?: number } | null>("/enquiries", { method: "POST", body: JSON.stringify({
        patientId: user?.role === "PATIENT" ? Number(user.id) : undefined,
        patientName: f.name.trim(), patientEmail: f.email.trim(),
        patientPhone: f.phone.replace(/[\s-]/g, "") || undefined, enquiryType: "INTERNATIONAL",
        country: f.country.trim(), message: `[${type.label}] ${f.message.trim()}${extra}`,
        treatmentInterest: showInterest && f.interest.trim() ? f.interest.trim() : undefined,
        preferredDate: showDate && f.date ? f.date : undefined,
      }) });
      setSent({ id: res?.id });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(Object.fromEntries(Object.entries(err.fields).map(([k, m]) => [FIELD_MAP[k] ?? k, m])));
      else setError(err instanceof ApiError && err.status === 429 ? "Too many messages. Please wait a minute and try again." : "We could not send your enquiry. Please try again, or call us.");
    } finally { setBusy(false); }
  }

  if (sent) {
    return (
      <div role="status" className="animate-rise rounded-3xl bg-white p-10 text-center shadow-xl ring-1 ring-navy-700/5">
        <CircleCheck size={56} strokeWidth={1.5} aria-hidden="true" className="mx-auto text-lilac-600" />
        <h3 className="mt-4 font-display text-5xl font-bold text-navy-700">{tr("Enquiry received")}</h3>
        {sent.id != null && <p className="mt-1 text-sm text-ink/60">{tr("Reference")} #{sent.id}</p>}
        <p className="mx-auto mt-3 max-w-sm text-ink/75">{tr("Thank you. Our team will reply to")} <bdi>{f.email.trim()}</bdi>.</p>
        <AppBanner variant="done" className="mt-6 text-left" />
        <button onClick={() => { setSent(null); setF(p => ({ ...p, message: "", interest: "", date: "", diagnosis: "" })); }} className="mt-6 rounded-full border-2 border-navy-700 px-7 py-2.5 font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">{tr("Send another enquiry")}</button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="rounded-3xl bg-white p-7 shadow-xl ring-1 ring-navy-700/5 md:p-9">
      <AppBanner className="mb-7" />
      <h3 className="font-display text-4xl font-bold text-navy-700">{tr("Send an enquiry")}</h3>
      <p className="mb-6 mt-1 text-ink/70">{tr("It takes about two minutes. You do not need an account.")}</p>

      <fieldset className="mb-6">
        <legend className="mb-2 text-sm font-semibold text-navy-700">{tr("What is this about?")}</legend>
        <div className="flex flex-wrap gap-2">
          {TYPES.map(t => (
            <button key={t.id} type="button" aria-pressed={f.kind === t.id} onClick={() => setF(p => ({ ...p, kind: t.id }))}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${f.kind === t.id ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/25 text-navy-700 hover:border-navy-700"}`}>
              <t.icon size={16} aria-hidden="true" /> {tr(t.label)}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label={tr("Full name")} icon={Icons.user} autoComplete="name" value={f.name} onChange={set("name")} error={errs.name && tr(errs.name)} />
        <Field label={tr("Email")} type="email" icon={Icons.mail} autoComplete="email" value={f.email} onChange={set("email")} error={errs.email && tr(errs.email)} />
        <Field label={tr("Phone (optional)")} type="tel" icon={Icons.phone} autoComplete="tel" placeholder="+971 50 123 4567" value={f.phone} onChange={set("phone")} error={errs.phone && tr(errs.phone)} />
        <Field label={tr("Country")} list="enquiry-countries" autoComplete="country-name" value={f.country} onChange={set("country")} error={errs.country && tr(errs.country)} />
        {showInterest && <Field label={tr("Treatment or speciality")} list="enquiry-interests" value={f.interest} onChange={set("interest")} error={errs.interest && tr(errs.interest)} />}
        {showDate && <Field label={tr(isEstimate ? "Planned travel date (optional)" : "Preferred date (optional)")} type="date" min={minDate} value={f.date} onChange={set("date")} error={errs.date && tr(errs.date)} />}
      </div>
      <datalist id="enquiry-countries">{COUNTRIES.map(c => <option key={c} value={c} />)}</datalist>
      <datalist id="enquiry-interests">{departments.map(d => <option key={d.id} value={d.name} />)}</datalist>

      {isEstimate && (
        <fieldset className="animate-rise mb-5 rounded-2xl bg-lilac-50 p-4 ring-1 ring-lilac-200 sm:p-5">
          <legend className="flex items-center gap-2 px-2 text-sm font-bold text-navy-700"><Calculator size={16} aria-hidden="true" /> {tr("Estimate details")}</legend>
          <p className="mb-4 text-sm text-ink/70">{tr("Share a few details so our team can prepare an estimate for you.")}</p>
          <div className="grid gap-x-4 sm:grid-cols-2">
            <Field label={tr("Diagnosis or condition (optional)")} value={f.diagnosis} onChange={set("diagnosis")} error={errs.diagnosis && tr(errs.diagnosis)} />
            <SelectField label={tr("Room preference")} value={f.room} onChange={setSel("room")} options={ROOMS} />
            <SelectField label={tr("Travelling with")} value={f.companions} onChange={setSel("companions")} options={COMPANIONS} />
            <SelectField label={tr("Medical reports")} value={f.reports} onChange={setSel("reports")} options={REPORTS} />
          </div>
        </fieldset>
      )}

      <label className="mb-4 block">
        <span className="mb-1 block text-sm font-semibold text-navy-700">{tr("Your message")}</span>
        <textarea rows={5} value={f.message} onChange={set("message")} maxLength={isEstimate ? 800 : 1000} placeholder={tr(type.hint)} aria-invalid={!!errs.message}
          className="w-full rounded-xl border border-navy-700/20 bg-lilac-50/50 px-4 py-3 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200 aria-[invalid=true]:border-red-600" />
        {errs.message && <span role="alert" className="mt-1 block text-sm text-red-700">{tr(errs.message)}</span>}
      </label>

      <div aria-hidden="true" className="absolute -left-[9999px]"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={e => setHp(e.target.value)} /></label></div>

      {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">{tr(error)}</p>}
      <button disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-3.5 font-semibold text-white shadow-lg shadow-navy-700/25 transition hover:bg-navy-900 disabled:opacity-60">
        {busy ? tr("Sending…") : <>{tr(isEstimate ? "Get my estimate" : "Send enquiry")} <Send size={18} aria-hidden="true" /></>}
      </button>
      <p className="mt-3 text-center text-xs text-ink/60">{tr("We use your details only to reply to this enquiry.")}</p>
    </form>
  );
}
