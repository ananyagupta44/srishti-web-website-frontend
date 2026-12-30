"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Field, Icons } from "@/components/AuthShell";
import { CalendarDays, Clock, HomeHeart, Stethoscope } from "@/components/icons";
import { api, ApiError } from "@/lib/api";
import { useAuth, type User } from "@/lib/auth";
import FamilyMembers, { genders, lastBirthDate, useFamily } from "@/components/FamilyMembers";
import { pretty } from "@/lib/admin";

interface Appointment {
  id: number;
  patientId?: number;
  patientName?: string;
  doctorId: number | null;
  doctorName: string | null;
  serviceId: number | null;
  serviceName: string | null;
  type: "DOCTOR" | "TEST" | "TREATMENT";
  preferredAt: string;
  startAt: string;
  endAt: string;
  patientTimeZone: string;
  status: "PENDING" | "CONFIRMED" | "REJECTED" | "CANCELLED" | "COMPLETED";
  reason: string | null;
  collectionType: string | null;
  collectionAddress: string | null;
  cancellationReason: string | null;
}

interface HomeNursingRequest {
  id: number;
  service: {
    id: number;
    name: string;
    price: number | null;
  };
  address: string;
  preferredDate: string;
  preferredTimeSlot: "MORNING" | "AFTERNOON" | "EVENING" | string;
  status: "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
  createdAt: string;
}

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-amber-100 text-amber-900 ring-amber-300/60",
  CONFIRMED: "bg-emerald-100 text-emerald-900 ring-emerald-300/60",
  COMPLETED: "bg-sky-100 text-sky-900 ring-sky-300/60",
  CANCELLED: "bg-slate-200 text-slate-700 ring-slate-300/60",
  REJECTED: "bg-red-100 text-red-800 ring-red-300/60",
};

function formatDateTime(iso: string, timeZone?: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      ...(timeZone ? { timeZone } : {}),
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function formatDateOnly(dateStr: string) {
  try {
    return new Intl.DateTimeFormat("en-IN", {
      dateStyle: "medium",
    }).format(new Date(`${dateStr}T00:00:00`));
  } catch {
    return dateStr;
  }
}

export default function ProfileForm() {
  const router = useRouter();
  const { user, updateUser, logout } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [dateOfBirth, setBirthDate] = useState(user?.dateOfBirth ?? "");
  const [gender, setGender] = useState(user?.gender ?? "");
  const family = useFamily(user?.role === "PATIENT" ? user.id : undefined);
  const [errs, setErrs] = useState<{ name?: string; email?: string; dateOfBirth?: string; gender?: string }>({});
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Appointments & Home Nursing state
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [nursingRequests, setNursingRequests] = useState<HomeNursingRequest[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [bookingsError, setBookingsError] = useState("");
  const [tab, setTab] = useState<"upcoming" | "past" | "nursing">("upcoming");
  const [cancellingId, setCancellingId] = useState<number | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteMsg, setDeleteMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [refresh, setRefresh] = useState(0);
  function loadBookings() {
    setLoadingBookings(true);
    setBookingsError("");
    setRefresh(r => r + 1);
  }

  useEffect(() => {
    if (!user) return;
    let active = true;
    Promise.allSettled([
      api<Appointment[]>(user.role === "DOCTOR" ? "/appointments/doctor/my" : "/appointments/my"),
      api<HomeNursingRequest[]>("/home-nursing-requests/my"),
    ]).then(([apptRes, nursingRes]) => {
      if (!active) return;
      if (apptRes.status === "fulfilled" && Array.isArray(apptRes.value)) {
        setAppointments([...apptRes.value].sort((a, b) =>
          new Date(b.startAt || b.preferredAt).getTime() - new Date(a.startAt || a.preferredAt).getTime()
        ));
      } else {
        setAppointments([]);
        setBookingsError("Unable to load some appointment records right now.");
      }
      setNursingRequests(nursingRes.status === "fulfilled" && Array.isArray(nursingRes.value) ? nursingRes.value : []);
      setLoadingBookings(false);
    });
    return () => { active = false; };
  }, [user, refresh]);

  if (!user) return null;

  const dirty = name.trim() !== user.name || email.trim() !== (user.email ?? "") ||
    dateOfBirth !== (user.dateOfBirth ?? "") || gender !== (user.gender ?? "");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const v: typeof errs = {};
    if (name.trim().length < 2) v.name = "Enter your full name.";
    if (email.trim() && !/^\S+@\S+\.\S+$/.test(email.trim())) v.email = "Enter a valid email address.";
    if (dateOfBirth && dateOfBirth > lastBirthDate()) v.dateOfBirth = "Use a date before today.";
    setErrs(v);
    setMsg(null);
    if (Object.keys(v).length) return;

    setBusy(true);
    try {
      const profile = { name: name.trim(), email: email.trim() || null, dateOfBirth: dateOfBirth || null, gender: gender || null };
      const res = await api<Partial<User> | null>("/users/me", { method: "PUT", body: JSON.stringify(profile) });
      updateUser({ ...user, ...profile, ...res, email: res?.email ?? email.trim() });
      setMsg({ ok: true, text: "Your details were saved." });
    } catch (err) {
      if (err instanceof ApiError && err.fields) setErrs(err.fields);
      else
        setMsg({
          ok: false,
          text:
            err instanceof ApiError && err.status === 409
              ? "That email is already used by another account."
              : err instanceof ApiError
                ? err.message
                : "We could not save your details. Please try again.",
        });
    } finally {
      setBusy(false);
    }
  }

  async function handleCancelAppointment(id: number) {
    setCancellingId(id);
    try {
      await api<Appointment>(
        `/appointments/${id}/cancel?reason=${encodeURIComponent("Cancelled by patient")}`,
        { method: "PATCH" }
      );
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, status: "CANCELLED", cancellationReason: "Cancelled by patient" }
            : a
        )
      );
    } catch (err) {
      setBookingsError(
        err instanceof ApiError
          ? err.message
          : "Could not cancel this appointment. Please try again."
      );
    } finally {
      setCancellingId(null);
    }
  }

  const upcomingAppointments = appointments.filter(
    (a) => a.status === "PENDING" || a.status === "CONFIRMED"
  );
  const pastAppointments = appointments.filter(
    (a) => a.status === "COMPLETED" || a.status === "CANCELLED" || a.status === "REJECTED"
  );

  const visibleAppointments =
    tab === "upcoming" ? upcomingAppointments : pastAppointments;

  return (
    <>
      <h1 className="font-display text-5xl font-bold leading-none text-navy-700">
        My profile
      </h1>
      <p className="mt-2 text-ink/70">
        Manage your personal details and view your hospital appointments and home nursing visits.
      </p>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
        {/* Left Column: Personal Details Form */}
        <form
          onSubmit={onSubmit}
          noValidate
          className="rounded-3xl bg-white p-7 ring-1 ring-navy-700/10"
        >
          <h2 className="mb-5 font-display text-3xl font-bold text-navy-700">
            Personal details
          </h2>
          <Field
            label="Full name"
            icon={Icons.user}
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            error={errs.name}
          />
          <Field
            label="Email (optional)"
            type="email"
            icon={Icons.mail}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            error={errs.email}
          />
          <label className="mb-4 block text-sm text-navy-900">Date of birth (optional)
            <input type="date" max={lastBirthDate()} value={dateOfBirth} onChange={e => setBirthDate(e.target.value)}
              className="mt-1 block w-full min-w-0 rounded-xl border border-navy-700/20 px-3 py-3" />
            {errs.dateOfBirth && <span role="alert" className="text-red-700">{errs.dateOfBirth}</span>}
          </label>
          <label className="mb-4 block text-sm text-navy-900">Gender (optional)
            <select value={gender} onChange={e => setGender(e.target.value)}
              className="mt-1 block w-full rounded-xl border border-navy-700/20 bg-white px-3 py-3">
              <option value="">Prefer not to say</option>
              {genders.map(v => <option key={v} value={v}>{pretty(v)}</option>)}
            </select>
            {errs.gender && <span role="alert" className="text-red-700">{errs.gender}</span>}
          </label>
          <Field
            label="Mobile number"
            icon={Icons.phone}
            value={user.phone ?? ""}
            readOnly
            aria-readonly="true"
          />
          <p className="-mt-2 mb-5 text-sm text-ink/60">
            Your mobile number is how you log in, so it cannot be changed here.
          </p>

          {msg && (
            <p
              role={msg.ok ? "status" : "alert"}
              className={`mb-4 rounded-xl p-3 text-sm font-medium ${
                msg.ok
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-red-100 text-red-800"
              }`}
            >
              {msg.text}
            </p>
          )}
          <button
            disabled={busy || !dirty}
            className="rounded-full bg-navy-700 px-8 py-3 font-semibold text-white transition-colors hover:bg-navy-900 disabled:opacity-50"
          >
            {busy ? "Saving…" : "Save changes"}
          </button>
        </form>

        {/* Right Column: Appointments & Home Nursing Bookings */}
        <section className="rounded-3xl bg-white p-7 ring-1 ring-navy-700/10">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-3xl font-bold text-navy-700">
              My bookings
            </h2>
            <button
              type="button"
              onClick={loadBookings}
              disabled={loadingBookings}
              className="rounded-full border border-navy-700/20 px-4 py-1.5 text-xs font-semibold text-navy-700 transition hover:bg-lilac-50 disabled:opacity-50"
            >
              {loadingBookings ? "Refreshing…" : "Refresh"}
            </button>
          </div>

          {/* Filter Tabs */}
          <div className="mt-5 flex flex-wrap gap-2 border-b border-navy-700/10 pb-4">
            <button
              type="button"
              onClick={() => setTab("upcoming")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === "upcoming"
                  ? "bg-navy-700 text-white"
                  : "bg-lilac-50 text-navy-700 hover:bg-lilac-100"
              }`}
            >
              Upcoming ({upcomingAppointments.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("past")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === "past"
                  ? "bg-navy-700 text-white"
                  : "bg-lilac-50 text-navy-700 hover:bg-lilac-100"
              }`}
            >
              Past ({pastAppointments.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("nursing")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                tab === "nursing"
                  ? "bg-navy-700 text-white"
                  : "bg-lilac-50 text-navy-700 hover:bg-lilac-100"
              }`}
            >
              Home nursing ({nursingRequests.length})
            </button>
          </div>

          {bookingsError && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-red-100 p-3 text-sm font-medium text-red-800"
            >
              {bookingsError}
            </p>
          )}

          {loadingBookings ? (
            <div className="mt-6 space-y-3">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className="h-24 animate-pulse rounded-2xl bg-lilac-50/80"
                />
              ))}
            </div>
          ) : tab === "nursing" ? (
            nursingRequests.length === 0 ? (
              <div className="mt-6 rounded-2xl bg-lilac-50/60 p-8 text-center">
                <HomeHeart
                  size={36}
                  aria-hidden="true"
                  className="mx-auto text-navy-700/60"
                />
                <p className="mt-3 font-semibold text-navy-800">
                  No home nursing requests yet
                </p>
                <p className="mt-1 text-sm text-ink/65">
                  When you request a home nursing visit, it will appear here.
                </p>
              </div>
            ) : (
              <ul className="mt-5 space-y-4">
                {nursingRequests.map((req) => (
                  <li
                    key={req.id}
                    className="rounded-2xl border border-navy-700/10 bg-lilac-50/40 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-semibold text-ink/55">
                          Request #{req.id}
                        </span>
                        <h3 className="font-display text-2xl font-bold text-navy-700">
                          {req.service?.name ?? "Home Nursing Visit"}
                        </h3>
                      </div>
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                          STATUS_STYLES[req.status] ??
                          "bg-slate-100 text-slate-800 ring-slate-300"
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink/80">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={15} aria-hidden="true" />
                        {formatDateOnly(req.preferredDate)}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Clock size={15} aria-hidden="true" />
                        {req.preferredTimeSlot}
                      </span>
                      {req.service?.price != null && (
                        <span className="font-semibold text-navy-800">
                          ₹{req.service.price}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-ink/70">
                      Address: {req.address}
                    </p>
                  </li>
                ))}
              </ul>
            )
          ) : visibleAppointments.length === 0 ? (
            <div className="mt-6 rounded-2xl bg-lilac-50/60 p-8 text-center">
              <CalendarDays
                size={36}
                aria-hidden="true"
                className="mx-auto text-navy-700/60"
              />
              <p className="mt-3 font-semibold text-navy-800">
                {tab === "upcoming"
                  ? "No upcoming appointments"
                  : "No past appointments"}
              </p>
              <p className="mt-1 text-sm text-ink/65">
                {tab === "upcoming"
                  ? "Any doctor consultations, lab tests, or treatments you book will show up here."
                  : "Completed or cancelled visits will appear in this tab."}
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {visibleAppointments.map((appt) => {
                const canCancel =
                  user.role === "PATIENT" &&
                  (appt.status === "PENDING" || appt.status === "CONFIRMED");

                const title =
                  appt.type === "DOCTOR"
                    ? appt.doctorName || appt.serviceName || "Doctor Consultation"
                    : appt.serviceName ||
                      (appt.type === "TEST" ? "Lab Test" : "Treatment");

                return (
                  <li
                    key={appt.id}
                    className="rounded-2xl border border-navy-700/10 bg-lilac-50/40 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-ink/60">
                          <span className="inline-flex items-center gap-1 rounded-md bg-white px-2 py-0.5 text-navy-700 ring-1 ring-navy-700/10">
                            <Stethoscope size={13} aria-hidden="true" />
                            {appt.type}
                          </span>
                          <span>#{appt.id}</span>
                        </div>
                        <h3 className="mt-1.5 font-display text-2xl font-bold text-navy-700">
                          {title}
                        </h3>
                        {appt.patientName && <p className="mt-1 font-medium text-navy-900">Patient · {appt.patientName}</p>}
                        {appt.type === "DOCTOR" && appt.serviceName && (
                          <p className="text-xs font-medium text-ink/70">
                            {appt.serviceName}
                          </p>
                        )}
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                          STATUS_STYLES[appt.status] ??
                          "bg-slate-100 text-slate-800 ring-slate-300"
                        }`}
                      >
                        {appt.status}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-ink/80">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={15} aria-hidden="true" />
                        {formatDateTime(
                          appt.startAt || appt.preferredAt,
                          appt.patientTimeZone
                        )}
                      </span>
                      {appt.collectionType && (
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-navy-700">
                          {appt.collectionType} collection
                        </span>
                      )}
                    </div>

                    {appt.reason && (
                      <p className="mt-2 text-xs text-ink/70">
                        Reason: {appt.reason}
                      </p>
                    )}

                    {appt.cancellationReason && (
                      <p className="mt-1.5 text-xs text-red-700">
                        Note: {appt.cancellationReason}
                      </p>
                    )}

                    {canCancel && (
                      <div className="mt-4 flex justify-end border-t border-navy-700/10 pt-3">
                        <button
                          type="button"
                          disabled={cancellingId === appt.id}
                          onClick={() => handleCancelAppointment(appt.id)}
                          className="rounded-full border border-red-300 bg-white px-4 py-1.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {cancellingId === appt.id
                            ? "Cancelling…"
                            : "Cancel appointment"}
                        </button>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
      {user.role === "PATIENT" && (
        <section id="delete-account" className="mt-8 scroll-mt-36 rounded-3xl border border-red-200 bg-red-50/60 p-6 ring-1 ring-red-200/50">
          <h2 className="font-display text-2xl font-semibold text-navy-700">Delete account</h2>
          <p className="mt-2 text-sm leading-relaxed text-ink/80">
            Permanently delete your patient account. You will lose access to the website and app. We may keep
            treatment records as required by law. This mobile number and email cannot be used to register again.
          </p>
          {deleteMsg && (
            <p className={`mt-3 text-sm ${deleteMsg.ok ? "text-emerald-800" : "text-red-800"}`}>{deleteMsg.text}</p>
          )}
          {!deleteOpen ? (
            <button
              type="button"
              className="mt-4 rounded-full border border-red-400 bg-white px-5 py-2 text-sm font-semibold text-red-800 hover:bg-red-50"
              onClick={() => { setDeleteOpen(true); setDeleteMsg(null); }}
            >
              Delete my account
            </button>
          ) : (
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                disabled={deleteBusy}
                className="rounded-full bg-red-700 px-5 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-60"
                onClick={() => void (async () => {
                  setDeleteBusy(true);
                  setDeleteMsg(null);
                  try {
                    await api("/users/me", { method: "DELETE" });
                    await logout();
                    router.replace("/");
                  } catch (err) {
                    setDeleteMsg({
                      ok: false,
                      text: err instanceof ApiError ? err.message : "We could not delete your account. Try again or contact the hospital.",
                    });
                  } finally {
                    setDeleteBusy(false);
                  }
                })()}
              >
                {deleteBusy ? "Deleting…" : "Yes, delete permanently"}
              </button>
              <button type="button" className="text-sm font-semibold text-navy-700 underline" onClick={() => setDeleteOpen(false)}>
                Cancel
              </button>
            </div>
          )}
        </section>
      )}
      {user.role === "PATIENT" && (
        <div id="family" className="mt-8 scroll-mt-36">
          <FamilyMembers key={user.id} family={family} onChange={loadBookings} />
        </div>
      )}
    </>
  );
}
