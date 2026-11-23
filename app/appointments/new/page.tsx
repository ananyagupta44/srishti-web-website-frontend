import type { Metadata } from "next";
import BookingWizard from "@/components/booking/BookingWizard";
import { getDepartments, getDoctors, getServices } from "@/lib/data";
import { connection } from "next/server";

export const instant = false;

export const metadata: Metadata = { title: "Book an appointment | Srishti Hospital" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function BookPage({ searchParams }: { searchParams: SP }) {
 
  await connection(); // render at request time, so the current date is allowed
  const nonce = Date.now(); 
  const sp = await searchParams;
  const [departments, doctors, services] = await Promise.all([getDepartments(), getDoctors(), getServices()]);

  // Next 10 days in India time. Computed here (after the request is known) rather than in the browser.
  const ist = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
  const dates = Array.from({ length: 10 }, (_, i) => ist.format(Date.now() + i * 86_400_000));

  return (
    <BookingWizard
     key={nonce}
      departments={departments} doctors={doctors} services={services} dates={dates}
      init={{ type: one(sp.type), department: one(sp.department), doctor: one(sp.doctor), service: one(sp.service), date: one(sp.date), time: one(sp.time) }}
    />
  );
}