"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

/* eslint-disable @typescript-eslint/no-explicit-any */
const CARDS = [
  { label: "Pending appointments", path: "/appointments?status=PENDING", href: "/admin/appointments?status=PENDING" },
  { label: "Confirmed appointments", path: "/appointments?status=CONFIRMED", href: "/admin/appointments?status=CONFIRMED" },
  { label: "Package enquiries waiting", path: "/package-enquiries?status=PENDING", href: "/admin/enquiries?view=packages&status=PENDING" },
  { label: "New patient enquiries", path: "/enquiries?status=NEW&size=1", href: "/admin/enquiries?view=patients&status=NEW" },
  { label: "Pending home visits", path: "/home-nursing-requests?status=PENDING&size=1", href: "/admin/enquiries?view=nursing&status=PENDING" },
  { label: "Unread notifications", path: "/notifications/unread-count", href: "/admin/notifications" },
  { label: "Doctors", path: "/doctors", href: "/admin/doctors" },
  { label: "Departments", path: "/departments?activeOnly=false", href: "/admin/departments" },
  { label: "Services", path: "/hospital-services?activeOnly=false", href: "/admin/services" },
  { label: "Packages", path: "/packages?activeOnly=false", href: "/admin/packages" },
];
const STEPS = [
  ["Departments", "/admin/departments", "Add the specialities patients can choose."],
  ["Services", "/admin/services", "Add the tests and treatments you offer."],
  ["Staff & users", "/admin/users", "Create each doctor's login account first."],
  ["Doctors", "/admin/doctors", "Create the profile and link the account. Upload a photo."],
  ["Schedules", "/admin/schedules", "Set weekly hours. Without them a doctor has no bookable slots."],
  ["Packages", "/admin/packages", "Add health packages. Start with “Includes A, B, C.”"],
];

export default function Overview() {
  const { user } = useAuth();
  const [counts, setCounts] = useState<(number | null)[] | null>(null);

  useEffect(() => {
    Promise.allSettled(CARDS.map(c => api<any>(c.path))).then(rs =>
      setCounts(rs.map(r => (r.status !== "fulfilled" ? null : Array.isArray(r.value) ? r.value.length : r.value?.totalElements ?? r.value?.page?.totalElements ?? r.value?.unreadCount ?? 0))));
  }, []);

  return (
    <>
      <p className="text-xs uppercase tracking-[0.25em] text-lilac-600">Admin</p>
      <h1 className="mt-3 font-display text-5xl leading-tight text-navy-700">Welcome, <em className="text-lilac-600">{user?.name.split(" ")[0]}</em>.</h1>

      <ul className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {CARDS.map((c, i) => (
          <li key={c.label}>
            <Link href={c.href} className="block rounded-2xl bg-white p-6 ring-1 ring-navy-700/10 transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.18)]">
              <p className="font-display text-6xl leading-none text-navy-700">{counts ? (counts[i] ?? "—") : <span className="inline-block h-12 w-16 animate-pulse rounded bg-lilac-50 align-middle" />}</p>
              <p className="mt-3 text-sm text-ink/65">{c.label}</p>
            </Link>
          </li>
        ))}
      </ul>

      <h2 className="mt-14 font-display text-3xl text-navy-700">Setting up? Do it in this order</h2>
      <ol className="mt-4 border-t border-navy-700/30">
        {STEPS.filter(([, href]) => href !== "/admin/users" || user?.role === "ADMIN").map(([t, href, d], i) => (
          <li key={t} className="border-b border-navy-700/15">
            <Link href={href} className="grid grid-cols-[2rem_minmax(0,1fr)] items-baseline gap-4 py-4 hover:text-lilac-600">
              <span className="font-display text-2xl italic text-lilac-600">{i + 1}</span>
              <span><span className="font-display text-2xl text-navy-700">{t}</span><span className="block text-sm text-ink/65">{d}</span></span>
            </Link>
          </li>
        ))}
      </ol>
    </>
  );
}
