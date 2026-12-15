"use client";

import { useEffect, useState } from "react";
import { CircleCheck, Clock, Send } from "@/components/icons";
import { Field } from "@/components/AuthShell";
import AppBanner from "@/components/AppBanner";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export interface HomeNursingService {
  id: number;
  name: string;
  description: string;
  price: number | null;
  active: boolean;
}

const TIME_SLOTS = [
  { value: "MORNING", label: "Morning", window: "8 AM – 12 PM" },
  { value: "AFTERNOON", label: "Afternoon", window: "12 PM – 4 PM" },
  { value: "EVENING", label: "Evening", window: "4 PM – 8 PM" },
];

const FIELD_MAP: Record<string, string> = {
  serviceId: "serviceId",
  address: "address",
  preferredDate: "preferredDate",
  preferredTimeSlot: "preferredTimeSlot",
};

export default function NursingRequestForm({
  minDate,
  initialServices = [],
}: {
  minDate: string;
  initialServices?: HomeNursingService[];
}) {
  const { user } = useAuth();

  const [services, setServices] = useState<HomeNursingService[]>(initialServices);
  const [loadingServices, setLoadingServices] = useState(initialServices.length === 0);

  const [f, setF] = useState({
    serviceId: initialServices[0] ? String(initialServices[0].id) : "",
    address: "",
    preferredDate: minDate || "",
    preferredTimeSlot: TIME_SLOTS[0].value,
  });

  const [hp, setHp] = useState("");
  const [errs, setErrs] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<{
    id?: number | string;
    serviceName?: string;
  } | null>(null);

  const set =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setF((p) => ({ ...p, [k]: e.target.value }));

  const setSel =
    (k: keyof typeof f) =>
    (e: React.ChangeEvent<HTMLSelectElement>) =>
      setF((p) => ({ ...p, [k]: e.target.value }));

  useEffect(() => {
    if (initialServices.length > 0) return;
    let active = true;

    async function loadServices() {
      try {
        const res = await api<
          HomeNursingService[] | { content?: HomeNursingService[]; data?: HomeNursingService[] }
        >("/home-nursing-services?activeOnly=true");
        if (!active) return;

        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.content)
            ? res.content
            : Array.isArray(res?.data)
              ? res.data
              : [];

        setServices(list);
        if (list.length > 0) {
          setF((p) => ({ ...p, serviceId: p.serviceId || String(list[0].id) }));
        }
      } catch {
        if (active) {
          setError("Unable to load home nursing services right now.");
        }
      } finally {
        if (active) setLoadingServices(false);
      }
    }

    loadServices();
    return () => {
      active = false;
    };
  }, [initialServices]);

  // Preselect service when a service card is clicked
  useEffect(() => {
    const onService = (e: Event) => {
      const detail = (e as CustomEvent<string | number>).detail;
      const match = services.find(
        (s) =>
          String(s.id) === String(detail) ||
          s.name.toLowerCase() === String(detail).toLowerCase()
      );
      if (match) {
        setF((p) => ({ ...p, serviceId: String(match.id) }));
      }
    };

    window.addEventListener("nursing:service", onService);
    return () => window.removeEventListener("nursing:service", onService);
  }, [services]);

  const selectedService = services.find((s) => String(s.id) === f.serviceId);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (hp) {
      setSent({});
      return;
    }

    if (!user) {
      setError("Please sign in to submit a home nursing request.");
      return;
    }

    const v: Record<string, string> = {};

    if (!f.serviceId) {
      v.serviceId = "Please select a home nursing service.";
    }

    if (f.address.trim().length < 5) {
      v.address = "Enter the complete home visit address.";
    }

    if (!f.preferredDate) {
      v.preferredDate = "Please select a preferred date.";
    } else if (f.preferredDate < minDate) {
      v.preferredDate = "Please select a valid future date.";
    }

    if (!f.preferredTimeSlot) {
      v.preferredTimeSlot = "Please select a preferred time slot.";
    }

    setErrs(v);
    if (Object.keys(v).length) return;

    const payload = {
      serviceId: Number(f.serviceId),
      address: f.address.trim(),
      preferredDate: f.preferredDate,
      preferredTimeSlot: f.preferredTimeSlot,
    };

    setBusy(true);

    try {
      const res = await api<{
        id?: number;
        service?: { id: number; name: string; price: number | null };
      }>("/home-nursing-requests", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setSent({
        id: res?.id,
        serviceName: res?.service?.name ?? selectedService?.name,
      });
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        setError("Your session has expired. Please sign in again to book.");
      } else if (err instanceof ApiError && err.fields) {
        setErrs(
          Object.fromEntries(
            Object.entries(err.fields).map(([k, m]) => [FIELD_MAP[k] ?? k, m])
          )
        );
      } else {
        setError(
          err instanceof ApiError && err.status === 429
            ? "Too many requests. Please wait a minute and try again."
            : "We could not send your request. Please try again, or call us."
        );
      }
    } finally {
      setBusy(false);
    }
  }

  // Success Screen
  if (sent) {
    return (
      <div
        role="status"
        className="animate-rise rounded-3xl border border-navy-700/10 bg-white p-10 text-center shadow-2xl"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-lilac-100 text-lilac-700">
          <CircleCheck size={40} aria-hidden="true" />
        </div>

        <h3 className="mt-5 font-display text-4xl font-bold text-navy-700">
          Request received
        </h3>

        {sent.id != null && (
          <p className="mt-2 inline-block rounded-full bg-lilac-50 px-3.5 py-1 text-xs font-semibold text-navy-700">
            Request #{sent.id}
            {sent.serviceName ? ` • ${sent.serviceName}` : ""}
          </p>
        )}

        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-ink/75">
          Thank you{user?.name ? `, ${user.name}` : ""}. Your request is{" "}
          <span className="font-semibold text-navy-700">PENDING</span> confirmation. Our care
          coordinator will reach out to you on{" "}
          <span className="font-medium text-navy-800">
            {user?.phone || "your registered number"}
          </span>
          .
        </p>

        <AppBanner variant="bookDone" className="mt-6 text-left" />

        <button
          onClick={() => {
            setSent(null);
            setF((p) => ({
              ...p,
              preferredDate: minDate || "",
              preferredTimeSlot: TIME_SLOTS[0].value,
            }));
            setErrs({});
            setError("");
          }}
          className="mt-6 rounded-full border-2 border-navy-700 px-7 py-2.5 text-sm font-semibold text-navy-700 transition hover:bg-navy-700 hover:text-white"
        >
          Send another request
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="relative overflow-hidden rounded-3xl border border-navy-700/10 bg-white shadow-2xl"
    >
      {/* Top Form Header Strip */}
      <div className="bg-navy-700 px-7 py-6 text-white md:px-9">
        <h3 className="font-display text-3xl font-bold">Request home nursing</h3>
        <p className="mt-1 text-sm text-white/85">
          {user
            ? `Booking as ${user.name}${user.phone ? ` (${user.phone})` : ""}`
            : "Sign in to schedule a home nursing visit"}
        </p>
      </div>

      <div className="p-7 md:p-9">
        <AppBanner variant="booking" className="mb-6" />

        {/* Service Selector */}
        <label className="mb-4 block">
          <span className="mb-1.5 block text-sm font-semibold text-navy-700">
            Service needed
          </span>
          <select
            value={f.serviceId}
            onChange={setSel("serviceId")}
            className={`w-full rounded-xl border bg-lilac-50/40 px-4 py-3 font-medium text-navy-900 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200 ${
              errs.serviceId ? "border-red-500" : "border-navy-700/20"
            }`}
          >
            {loadingServices ? (
              <option value="">Loading services...</option>
            ) : services.length > 0 ? (
              services.map((s) => (
                <option key={s.id} value={String(s.id)}>
                  {s.price != null ? `${s.name} — ₹${s.price}` : s.name}
                </option>
              ))
            ) : (
              <option value="">No services available</option>
            )}
          </select>
          {errs.serviceId && (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {errs.serviceId}
            </span>
          )}
        </label>

        {/* Selected Service Preview Pill */}
        {selectedService && (
          <div className="mb-5 flex items-center justify-between gap-4 rounded-2xl border border-lilac-200 bg-lilac-50/70 px-4 py-3">
            <p className="text-xs leading-relaxed text-navy-800/85">
              {selectedService.description}
            </p>
            {selectedService.price != null && (
              <span className="shrink-0 rounded-xl bg-white px-3 py-1.5 text-sm font-bold text-navy-800 shadow-sm">
                ₹{selectedService.price}
              </span>
            )}
          </div>
        )}

        {/* Preferred Date */}
        <Field
          label="Preferred visit date"
          type="date"
          min={minDate}
          value={f.preferredDate}
          onChange={set("preferredDate")}
          error={errs.preferredDate}
        />

        {/* Interactive Time Slot Pills */}
        <div className="mb-5">
          <span className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-navy-700">
            <Clock size={15} aria-hidden="true" />
            Preferred time slot
          </span>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
            {TIME_SLOTS.map((slot) => {
              const active = f.preferredTimeSlot === slot.value;
              return (
                <button
                  key={slot.value}
                  type="button"
                  onClick={() =>
                    setF((p) => ({ ...p, preferredTimeSlot: slot.value }))
                  }
                  className={`flex flex-col items-center rounded-xl border px-3 py-3 text-center transition ${
                    active
                      ? "border-navy-700 bg-navy-700 text-white shadow-md shadow-navy-700/20"
                      : "border-navy-700/15 bg-lilac-50/40 text-navy-800 hover:border-lilac-400 hover:bg-white"
                  }`}
                >
                  <span className="text-sm font-semibold">{slot.label}</span>
                  <span
                    className={`mt-0.5 text-[11px] ${
                      active ? "text-lilac-200" : "text-ink/60"
                    }`}
                  >
                    {slot.window}
                  </span>
                </button>
              );
            })}
          </div>
          {errs.preferredTimeSlot && (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {errs.preferredTimeSlot}
            </span>
          )}
        </div>

        {/* Home Visit Address */}
        <label className="mb-5 block">
          <span className="mb-1.5 block text-sm font-semibold text-navy-700">
            Home visit address
          </span>
          <textarea
            rows={3}
            value={f.address}
            onChange={set("address")}
            maxLength={400}
            autoComplete="street-address"
            placeholder="House / Flat number, Building, Street, Landmark, Area, City"
            className={`w-full rounded-xl border bg-lilac-50/40 px-4 py-3 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200 ${
              errs.address ? "border-red-500" : "border-navy-700/20"
            }`}
          />
          {errs.address && (
            <span className="mt-1 block text-xs font-medium text-red-600">
              {errs.address}
            </span>
          )}
        </label>

        {/* Honeypot field */}
        <div aria-hidden="true" className="absolute -left-[9999px]">
          <label>
            Website
            <input
              tabIndex={-1}
              autoComplete="off"
              value={hp}
              onChange={(e) => setHp(e.target.value)}
            />
          </label>
        </div>

        {error && (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-red-50 p-3.5 text-sm font-medium text-red-700"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || loadingServices || services.length === 0}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-4 font-semibold text-white shadow-lg shadow-navy-700/25 transition hover:-translate-y-0.5 hover:bg-navy-900 disabled:translate-y-0 disabled:opacity-60"
        >
          {busy ? (
            "Sending request…"
          ) : !user ? (
            "Sign in to request"
          ) : (
            <>
              Confirm &amp; send request
              <Send size={18} aria-hidden="true" />
            </>
          )}
        </button>

        <p className="mt-3 text-center text-xs text-ink/60">
          Your contact details are taken automatically from your signed-in profile.
        </p>
      </div>
    </form>
  );
}