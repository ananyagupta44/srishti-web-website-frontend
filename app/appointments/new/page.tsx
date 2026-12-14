import type { Metadata } from "next";
import BookingWizard from "@/components/booking/BookingWizard";
import { getDepartments, getDoctors } from "@/lib/data";
import { getServicesByIds } from "@/lib/serviceSearch";
import { connection } from "next/server";

export const instant = false;

export const metadata: Metadata = { title: "Request an appointment | Srishti Hospital" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function BookPage({ searchParams }: { searchParams: SP }) {
  await connection(); // render at request time, so the current date is allowed
  const nonce = Date.now();
  const sp = await searchParams;

  // The catalogue has 1000+ tests and treatments, so it is NOT loaded here. Only the one service named in
  // the link (?service=) is fetched; the wizard searches the rest on the server as the visitor types.
  const serviceId = one(sp.service);
  const [departments, doctors, picked] = await Promise.all([
    getDepartments(), getDoctors(), serviceId ? getServicesByIds([serviceId]) : Promise.resolve([]),
  ]);

  // Next 10 days in India time. Computed here (after the request is known) rather than in the browser.
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
  const dates = Array.from({ length: 10 }, (_, i) => ist.format(Date.now() + i * 86_400_000));

  return (
    <BookingWizard
      key={nonce}
      departments={departments} doctors={doctors} initialService={picked[0] ?? null} dates={dates}
      init={{ type: one(sp.type), department: one(sp.department), doctor: one(sp.doctor), service: serviceId, date: one(sp.date), time: one(sp.time) }}
    />
  );
}
