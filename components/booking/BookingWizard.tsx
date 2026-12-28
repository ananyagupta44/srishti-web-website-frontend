"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Building2, Check, FlaskConical, HeartPulse, House, Lock, Phone, Stethoscope, type IconType } from "@/components/icons";
import DoctorAvatar from "@/components/DoctorAvatar";
import AppBanner from "@/components/AppBanner";
import Ticket from "./Ticket";
import ServicePicker from "./ServicePicker";
import { useAuth } from "@/lib/auth";
import FamilyMembers, { useFamily } from "@/components/FamilyMembers";
import { api, ApiError } from "@/lib/api";
import { fmtDay, fmtTime, fmtWeekday, istDate, istTime } from "@/lib/format";
import { getAvailability, type DaySlots } from "@/lib/slots";
import type { Dept, Doctor, ServiceItem } from "@/lib/data";
import { useRouter } from "next/navigation";

type Kind = "DOCTOR" | "TEST" | "TREATMENT";
interface Init { type?: string; department?: string; doctor?: string; service?: string; date?: string; time?: string }


const KINDS: { id: Kind; title: string; text: string; icon: IconType }[] = [
  { id: "DOCTOR", title: "See a doctor", text: "Consult a specialist in person", icon: Stethoscope },
  { id: "TEST", title: "Get a test", text: "Tests, scans and health packages", icon: FlaskConical },
  { id: "TREATMENT", title: "Plan a treatment", text: "Procedures and treatments", icon: HeartPulse },
];
const STEPS = ["Need", "Choose", "When", "Request"];
// Preferred times offered for tests and treatments (the API has no slot list for these). Edit to match the hospital.
const TEST_HOURS = ["07:00", "08:00", "09:00", "10:00", "11:00"];

const opt = (on: boolean) =>
  `rounded-2xl border p-4 text-left transition ${on ? "border-lilac-500 bg-lilac-500 text-navy-900" : "border-white/20 bg-white/5 text-white hover:border-lilac-500 hover:bg-white/10"}`;
const chip = (on: boolean) =>
  `rounded-full border px-4 py-1.5 text-sm font-medium transition ${on ? "border-lilac-500 bg-lilac-500 text-navy-900" : "border-white/25 text-white hover:border-lilac-500"}`;
const input = "w-full rounded-xl border border-white/20 bg-white px-4 py-3 text-ink outline-none focus:ring-4 focus:ring-lilac-500/50";
const timeBtn = (on: boolean) =>
  `w-full rounded-lg border px-2 py-2.5 text-sm font-medium transition ${on ? "border-lilac-500 bg-lilac-500 text-navy-900" : "border-white/25 hover:border-lilac-500"}`;

function DateTile({ date, sub, on, disabled, onClick }: { date: string; sub?: string; on: boolean; disabled?: boolean; onClick: () => void }) {
  const month = new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short" });
  return (
    <button onClick={onClick} disabled={disabled} aria-pressed={on}
      className={`w-[88px] shrink-0 overflow-hidden rounded-xl border text-center transition disabled:cursor-not-allowed disabled:opacity-35 ${on ? "border-lilac-500 bg-lilac-500 text-navy-900" : "border-white/20 bg-white/5 text-white enabled:hover:border-lilac-500"}`}>
      <span className={`block py-1 text-[11px] font-semibold uppercase tracking-widest ${on ? "bg-navy-900 text-lilac-200" : "bg-lilac-500 text-navy-900"}`}>{month}</span>
      <span className="block pt-2 font-display text-4xl font-bold leading-none">{Number(date.slice(8))}</span>
      <span className="block text-xs">{fmtWeekday(date)}</span>
      <span className="block min-h-[1.5rem] pb-2 pt-0.5 text-[11px] opacity-80">{sub}</span>
    </button>
  );
}

function LoginBox({ href, title, text }: { href: string; title: string; text: string }) {
  return (
    <div className="rounded-2xl border border-white/20 bg-white/5 p-6">
      <p className="flex items-center gap-2 font-display text-3xl font-bold"><Lock size={24} aria-hidden="true" /> {title}</p>
      <p className="mt-1 text-white/70">{text}</p>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Link href={href} className="rounded-full bg-lilac-500 px-7 py-3 font-semibold text-navy-900 hover:bg-lilac-200">Log in</Link>
        <Link href={href.replace("/login", "/register")} className="text-sm font-semibold underline">New here? Create an account</Link>
      </div>
    </div>
  );
}

// `initialService` is the one service named in the link (?service=). The full catalogue is never sent to the browser:
// ServicePicker searches it on the server, 20 results at a time.
export default function BookingWizard({ departments, doctors, initialService = null, dates, init }: {
  departments: Dept[]; doctors: Doctor[]; initialService?: ServiceItem | null; dates: string[]; init: Init;
}) {
  const { user, loading: authLoading } = useAuth();
  const uid = user?.id;
  const isPatient = user?.role === "PATIENT";

  // Prefill from the URL (doctor profile, department pages and banners all link here with params)
  const doc0 = doctors.find(d => String(d.id) === init.doctor);
  const svc0 = initialService ?? undefined;
  // A health package is handled under "test"
  const type0: Kind | null = doc0 ? "DOCTOR" : svc0 ? (svc0.type === "TREATMENT" ? "TREATMENT" : "TEST")
    : (["DOCTOR", "TEST", "TREATMENT"] as string[]).includes(init.type ?? "") ? (init.type as Kind) : null;

  const [step, setStep] = useState(doc0 || svc0 ? 2 : type0 ? 1 : 0);
  const [type, setType] = useState<Kind | null>(type0);
  const [dept, setDept] = useState(init.department ?? "");
  const [doctorId, setDoctorId] = useState(doc0 ? String(doc0.id) : "");
  const [service, setService] = useState<ServiceItem | null>(svc0 ?? null);
  const [testTab, setTestTab] = useState<"TEST" | "PACKAGE">(svc0?.type === "PACKAGE" ? "PACKAGE" : "TEST");
  const [pickedDate, setDate] = useState(init.date ?? "");
  const [pickedTime, setTime] = useState(init.time ?? "");
  const [mode, setMode] = useState<"hospital" | "home">("hospital");
  const [address, setAddress] = useState("");
  const [reason, setReason] = useState("");
  const [availability, setAvailability] = useState<{ key: string; days: DaySlots[] }>();
  const [slotKey, setSlotKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ start?: string; enquiry?: boolean } | null>(null);
  const router = useRouter();

  const doctor = doctors.find(d => String(d.id) === doctorId);
  const isPkg = service?.type === "PACKAGE";
  const home = type === "TEST" && mode === "home" && !isPkg; // packages include scans, so no home collection
  const [recipient, setRecipient] = useState<"self" | number | null>("self");
  const forFamily = !isPkg && recipient !== "self";
  const family = useFamily(isPatient && forFamily ? uid : undefined);
  const member = forFamily ? family.members?.find(m => m.id === recipient) : undefined;
  const patient = forFamily ? member?.name : user?.name;
  const needsPatient = forFamily && !member;
  const doctorUserId = doctor?.userId;

  // A response belongs to one doctor, signed-in account and refresh attempt.
  const requestKey = type === "DOCTOR" && doctorUserId != null && uid != null && isPatient
    ? JSON.stringify([doctorUserId, uid, slotKey]) : "";
  const days = availability?.key === requestKey ? availability.days : null;
  const selectedDay = days?.find(day => day.date === pickedDate);
  const date = days && !selectedDay?.slots.length ? "" : pickedDate;
  const time = days && !selectedDay?.slots.includes(pickedTime) ? "" : pickedTime;

  useEffect(() => {
    if (!requestKey || doctorUserId == null) return;
    let active = true;
    getAvailability(doctorUserId).catch(() => []).then(days => {
      if (active) setAvailability({ key: requestKey, days });
    });
    return () => { active = false; };
  }, [requestKey, doctorUserId]);

  function pickType(k: Kind) {
    if (k !== type) {
      setDoctorId(""); setService(null); setDate(""); setTime(""); setRecipient("self");
    }
    setType(k); setStep(1);
  }

  const canNext = [
    !!type,
    type === "DOCTOR" ? !!doctorId : !!service,
    type === "DOCTOR" ? !!date && !!time : isPkg ? !!date : !!date && !!time && (!home || address.trim().length >= 10),
  ][step] ?? false;

  const qs = new URLSearchParams();
  if (type) qs.set("type", type);
  if (doctorId) qs.set("doctor", doctorId);
  if (service) qs.set("service", String(service.id));
  if (date) qs.set("date", date);
  if (time) qs.set("time", time);
  const loginHref = `/login?next=${encodeURIComponent(`/appointments/new?${qs}`)}`;

  async function submit() {
    if (busy || !isPatient || needsPatient) return;
    setError(""); setBusy(true);
    try {
      if (isPkg && service) {
        // Packages are enquiries, not bookings: reception contacts the patient
        const message = [`Preferred date: ${fmtDay(date)}`, reason.trim()].filter(Boolean).join(". ");
        await api("/package-enquiries", { method: "POST", body: JSON.stringify({
          packageName: service.name, packageId: Number(String(service.id).replace(/^p-/, "")), message,
        }) });
        setDone({ enquiry: true });
        return;
      }
      const preferredAt = type === "DOCTOR"
        ? days?.find(d => d.date === date)?.iso[time]
        : new Date(`${date}T${time}:00+05:30`).toISOString();
      if (!preferredAt) { setError("Please choose a time again."); setStep(2); return; }

      const res = await api<{ startAt?: string } | null>("/appointments", { method: "POST", body: JSON.stringify({
        patientId: member?.id,
        doctorId: type === "DOCTOR" ? Number(doctorUserId) : undefined,
        serviceId: type !== "DOCTOR" ? Number(service?.id) : undefined,
        type, preferredAt, patientTimeZone: "Asia/Kolkata",
        reason: reason.trim() || undefined,
        collectionType: type === "TEST" ? (home ? "HOME" : "HOSPITAL") : undefined,
        collectionAddress: home ? address.trim() : undefined,
      }) });
      setDone({ start: res?.startAt ?? preferredAt });
    } catch (e) {
      if (e instanceof ApiError && e.status === 409 && type === "DOCTOR") {
        setError("That time was just taken. Please choose another.");
        setTime(""); setSlotKey(k => k + 1); setStep(2);
      } else if (e instanceof ApiError && e.status === 401) {
        setError("Your session has expired. Please log in again.");
      } else if (e instanceof ApiError && e.status === 403) {
        setError(forFamily ? "This profile is unavailable. Check your family members before booking again." : "Booking is only available to patient accounts.");
      } else {
        const field = e instanceof ApiError && e.fields ? Object.values(e.fields)[0] : "";
        setError(field || (e instanceof ApiError ? e.message : "We couldn't complete this. Please try again."));
      }
    } finally { setBusy(false); }
  }

  const when = done?.start ? `${fmtWeekday(istDate(done.start))}, ${fmtDay(istDate(done.start))} at ${fmtTime(istTime(done.start))}` : "";

  const rows = [
    { label: "Visit", value: isPkg ? "Health package" : KINDS.find(k => k.id === type)?.title },
    { label: type === "DOCTOR" || !type ? "With" : isPkg ? "Package" : "Service", value: type === "DOCTOR" ? doctor?.name : service?.name },
    { label: "Date", value: date ? `${fmtWeekday(date)}, ${fmtDay(date)}` : undefined },
    { label: "Time", value: isPkg ? (date ? "We will call you" : undefined) : time ? fmtTime(time) : undefined },
    { label: "Place", value: type ? (home ? "Home collection" : "Srishti Hospital, Jagatpura") : undefined },
    ...(done ? [{ label: "Status", value: done.enquiry ? "Enquiry received" : "Waiting for confirmation" }] : []),
  ];

  const heading = [
    "What do you need today?",
    type === "DOCTOR" ? "Who would you like to see?" : type === "TEST" ? "Which test or package?" : "Which treatment?",
    "When suits you?",
    "Almost done.",
  ][step];

  const visibleDoctors = doctors.filter(d => !dept || String(d.departmentId) === dept);
  const skeleton = (
    <div role="status" className="flex gap-3" aria-label="Checking available times">
      {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-[112px] w-[88px] animate-pulse rounded-xl bg-white/10" />)}
    </div>
  );

  return (
    <section className="relative min-h-[calc(100svh-7.5rem)] overflow-hidden bg-navy-900 text-white">
      <div aria-hidden="true" className="animate-spin-slow absolute -left-48 -top-48 h-[620px] w-[620px] rounded-full border-[44px] border-lilac-500/15 border-t-lilac-500/50" />
      <div aria-hidden="true" className="animate-float absolute -bottom-40 -right-32 h-[460px] w-[460px] rounded-full border-[34px] border-lilac-500/15" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 lg:grid-cols-[minmax(0,1fr)_384px] lg:items-start lg:gap-16">
        <div className="min-w-0">
          {done ? (
            <div role="status" className="animate-rise">
              <h1 className="font-display text-6xl font-bold leading-none md:text-7xl">{done.enquiry ? "Enquiry sent." : "Request sent."}</h1>
              {!done.enquiry && <p className="mt-4 text-lg">Patient · {patient}</p>}
              <p className="mt-5 max-w-lg text-lg text-white/80">
                {done.enquiry
                  ? "Our reception team will contact you to arrange your health package."
                  : `We have received your request for ${when}. Our team will confirm it. You can follow it or cancel it any time under My appointments.`}
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
  {done.enquiry
    ? <Link href="/services" className="rounded-full bg-lilac-500 px-7 py-3 font-medium text-navy-900 hover:bg-lilac-200">Browse more packages</Link>
    : <Link href="/dashboard/appointments" className="rounded-full bg-lilac-500 px-7 py-3 font-medium text-navy-900 hover:bg-lilac-200">View my appointments</Link>}
  <button onClick={() => router.push("/appointments/new")} className="rounded-full border border-white/50 px-7 py-3 font-medium hover:bg-white/10">Book another</button>
  <Link href="/" className="rounded-full border border-white/50 px-7 py-3 font-medium hover:bg-white/10">Back to home</Link>
</div>
            </div>
          ) : (
            <>
              <ol aria-label="Progress" className="mb-10 flex items-center gap-3 text-sm">
                {STEPS.map((s, i) => (
                  <li key={s} className="flex flex-1 items-center gap-3 last:flex-none">
                    <button disabled={i >= step} onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined}
                      className={`flex items-center gap-2 font-semibold ${i === step ? "text-white" : i < step ? "text-lilac-200 hover:text-white" : "text-white/50"}`}>
                      <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs ${i < step ? "border-lilac-500 bg-lilac-500 text-navy-900" : i === step ? "border-white" : "border-white/30"}`}>
                        {i < step ? <Check size={14} aria-hidden="true" /> : `0${i + 1}`}
                      </span>
                      <span className="hidden sm:inline">{s}</span>
                    </button>
                    {i < STEPS.length - 1 && <span aria-hidden="true" className={`h-px flex-1 ${i < step ? "bg-lilac-500" : "bg-white/20"}`} />}
                  </li>
                ))}
              </ol>

              <h1 key={step} className="animate-rise font-display text-5xl font-bold leading-none md:text-7xl">{heading}</h1>

              <div key={`s${step}`} className="animate-rise mt-8">
                {/* STEP 1: need */}
                {step === 0 && (
                  <ul className="grid gap-4 sm:grid-cols-3">
                    {KINDS.map(k => (
                      <li key={k.id}>
                        <button onClick={() => pickType(k.id)} aria-pressed={type === k.id} className={`${opt(type === k.id)} h-full w-full p-6`}>
                          <k.icon size={40} strokeWidth={1.5} aria-hidden="true" />
                          <span className="mt-4 block font-display text-3xl font-bold leading-tight">{k.title}</span>
                          <span className="mt-1 block text-sm opacity-80">{k.text}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}

                {/* STEP 2: choose */}
                {step === 1 && type === "DOCTOR" && (
                  <>
                    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by department">
                      <button onClick={() => setDept("")} aria-pressed={!dept} className={chip(!dept)}>All</button>
                      {departments.map(d => (
                        <button key={d.id} onClick={() => setDept(String(d.id))} aria-pressed={dept === String(d.id)} className={chip(dept === String(d.id))}>{d.name}</button>
                      ))}
                    </div>
                    {visibleDoctors.length === 0 ? (
                      <p className="mt-6 text-white/70">No doctors found here. Try another department.</p>
                    ) : (
                      <ul className="mt-5 grid max-h-[430px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2">
                        {visibleDoctors.map(d => (
                          <li key={d.id}>
                            <button aria-pressed={doctorId === String(d.id)}
                              onClick={() => { if (doctorId !== String(d.id)) { setDoctorId(String(d.id)); setDate(""); setTime(""); } }}
                              className={`${opt(doctorId === String(d.id))} flex w-full items-center gap-4`}>
                              <DoctorAvatar name={d.name} image={d.image} size={52} />
                              <span className="min-w-0">
                                <span className="block font-display text-2xl font-bold leading-tight">{d.name}</span>
                                <span className="block truncate text-sm opacity-80">{d.departmentName}</span>
                              </span>
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )}
                {step === 1 && type !== "DOCTOR" && (
                  <>
                    {type === "TEST" && (
                      <div role="group" aria-label="Tests or health packages" className="mb-5 flex gap-2">
                        {([["TEST", "Tests"], ["PACKAGE", "Health packages"]] as const).map(([k, label]) => (
                          <button key={k} onClick={() => { if (k !== testTab) { setTestTab(k); setService(null); setTime(""); } }} aria-pressed={testTab === k} className={chip(testTab === k)}>{label}</button>
                        ))}
                      </div>
                    )}
                    <ServicePicker tone="dark" type={type === "TEST" ? testTab : "TREATMENT"} departments={departments}
                      selected={service ? [service] : []} onChange={next => { setService(next[0] ?? null); setTime(""); }} />
                  </>
                )}

                {/* STEP 3: when */}
                {step === 2 && type === "DOCTOR" && (
  doctorUserId == null
    ? <p className="text-white/80">Online booking is not available for this doctor.</p>
    : authLoading ? skeleton
    : !user ? <LoginBox href={loginHref} title="Log in to see available times" text="Open slots are shown to patients who are logged in. Your choices are saved, so you will come straight back here." />
    : !isPatient ? <p className="text-white/80">Booking is available to patient accounts.</p>
    : !days ? skeleton
    : !days.some(d => d.slots.length) ? (
      <div className="rounded-2xl border border-white/20 bg-white/5 p-6">
        <p className="font-display text-3xl font-bold">No open slots in the next 10 days</p>
        <p className="mt-1 text-white/70">Try another doctor, or call us and we will find a time for you.</p>
                      <a href="tel:+911414390000" className="mt-4 inline-flex items-center gap-2 rounded-full bg-lilac-500 px-6 py-2.5 font-semibold text-navy-900 hover:bg-lilac-200"><Phone size={16} aria-hidden="true" /> Call to book</a>
                    </div>
                  ) : (
                    <>
                      <div className="flex gap-3 overflow-x-auto pb-3" role="group" aria-label="Choose a date">
                        {days.map(d => (
                          <DateTile key={d.date} date={d.date} on={date === d.date} disabled={!d.slots.length}
                            sub={d.slots.length ? `${d.slots.length} slots` : "Full"} onClick={() => { setDate(d.date); setTime(""); }} />
                        ))}
                      </div>
                      {selectedDay && (
                        <ul aria-label="Choose a time" className="mt-6 grid grid-cols-3 gap-2 sm:grid-cols-4">
                          {selectedDay.slots.map(t => (
                            <li key={t}><button onClick={() => setTime(t)} aria-pressed={time === t} className={timeBtn(time === t)}>{fmtTime(t)}</button></li>
                          ))}
                        </ul>
                      )}
                    </>
                  )
                )}
                {step === 2 && type !== "DOCTOR" && (
                  <>
                    <p className="mb-3 text-white/70">{isPkg ? "Pick the day you would like to come. Our team will contact you." : "Pick the day and time you prefer."}</p>
                    <div className="flex gap-3 overflow-x-auto pb-3" role="group" aria-label="Choose a date">
                      {dates.map(d => <DateTile key={d} date={d} on={date === d} onClick={() => setDate(d)} />)}
                    </div>
                    {!isPkg && (
                      <ul aria-label="Choose a time" className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                        {TEST_HOURS.map(t => <li key={t}><button onClick={() => setTime(t)} aria-pressed={time === t} className={timeBtn(time === t)}>{fmtTime(t)}</button></li>)}
                      </ul>
                    )}
                    {type === "TEST" && !isPkg && (
                      <div className="mt-6">
                        <div role="group" aria-label="Where should we take the sample?" className="grid gap-3 sm:grid-cols-2">
                          {([["hospital", "At the hospital", Building2], ["home", "Home collection", House]] as const).map(([m, t, Ic]) => (
                            <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)} className={`${opt(mode === m)} flex items-center gap-3`}>
                              <Ic size={22} aria-hidden="true" /><span className="font-semibold">{t}</span>
                            </button>
                          ))}
                        </div>
                        {home && (
                          <label className="mt-4 block">
                            <span className="mb-1 block text-sm font-semibold">Collection address</span>
                            <textarea rows={3} value={address} onChange={e => setAddress(e.target.value)} maxLength={300}
                              placeholder="House or flat number, street, area, landmark" className={input} />
                            {address.trim().length < 10 && <span className="mt-1 block text-sm text-white/70">Enter your full address so our team can find you.</span>}
                          </label>
                        )}
                      </div>
                    )}
                  </>
                )}

                {/* STEP 4: confirm */}
                {step === 3 && (
                  <>
                    {isPatient && !isPkg && (
                      <fieldset disabled={busy} className="mb-6 min-w-0 space-y-4">
                        <legend className="mb-3 font-display text-2xl">Who is this appointment for?</legend>
                        <div className="flex flex-wrap gap-3">
                          <button type="button" aria-pressed={!forFamily} onClick={() => setRecipient("self")} className={chip(!forFamily)}>
                            Myself · {user.name}
                          </button>
                          <button type="button" aria-pressed={forFamily} onClick={() => { if (!forFamily) setRecipient(null); }} className={chip(forFamily)}>
                            Someone else
                          </button>
                        </div>
                        {forFamily && <FamilyMembers key={uid} family={family}
                          picker={{ selected: typeof recipient === "number" ? recipient : null, select: setRecipient }} />}
                      </fieldset>
                    )}
                    <label className="block">
                      <span className="mb-1 block text-sm font-semibold">{type === "DOCTOR" ? "What would you like to discuss? (optional)" : "Anything we should know? (optional)"}</span>
                      <textarea rows={4} value={reason} onChange={e => setReason(e.target.value)} maxLength={500} className={input}
                        placeholder="For example: symptoms, how long, current medicines" />
                    </label>
                    <p className="mt-3 text-sm text-white/70">
                      {isPkg ? "This sends an enquiry. Our reception team will contact you to arrange your package."
                        : "This sends a request. Our team will confirm your time, and you can follow it or cancel it under My appointments."}
                    </p>

                    {error && <p role="alert" className="mt-5 rounded-xl bg-red-100 p-3 text-sm font-medium text-red-800">{error}</p>}

                    {authLoading ? null : user ? (
                      <button onClick={submit} disabled={busy || !isPatient || needsPatient}
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-lilac-500 px-9 py-4 text-lg font-semibold text-navy-900 transition hover:bg-lilac-200 disabled:opacity-60">
                        {busy ? "Sending…" : isPkg ? "Send enquiry" : "Send request"} {!busy && <ArrowRight size={20} aria-hidden="true" />}
                      </button>
                    ) : (
                      <div className="mt-6"><LoginBox href={loginHref} title="Log in to continue" text="Your choices are saved. You will come straight back here." /></div>
                    )}
                    {user && !isPatient && <p className="mt-3 text-sm text-white/80">Booking is available to patient accounts.</p>}
                  </>
                )}
              </div>

              <div className="mt-10 flex items-center gap-4 empty:hidden">
                {step > 0 && (
                  <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 font-medium text-white/80 hover:text-white">
                    <ArrowLeft size={18} aria-hidden="true" /> Back
                  </button>
                )}
                {step > 0 && step < 3 && (
                  <button disabled={!canNext} onClick={() => setStep(step + 1)}
                    className="ml-auto inline-flex items-center gap-2 rounded-full bg-lilac-500 px-8 py-3.5 font-semibold text-navy-900 transition enabled:hover:bg-lilac-200 disabled:opacity-40">
                    Continue <ArrowRight size={18} aria-hidden="true" />
                  </button>
                )}
              </div>
            </>
          )}
          <AppBanner variant="appointment" />
        </div>

        <Ticket rows={rows} patient={needsPatient ? "Select a patient" : patient} sent={!!done} stamp={done?.enquiry ? "Enquiry sent" : "Requested"} />
      </div>
    </section>
  );
}
