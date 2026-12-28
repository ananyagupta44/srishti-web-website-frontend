import { Inter } from "next/font/google";
import type { Metadata } from "next";
import { getDepartments, getDoctors } from "@/lib/data";
import Directory from "./Directory";
import "./directory.css";

export const instant = false;
const inter = Inter({ subsets: ["latin"], display: "swap" });
export const metadata: Metadata = { title: "Find a doctor | Srishti Hospital" };

type Filters = { q?: string | string[]; department?: string | string[] };

export default async function DoctorsPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const [{ q = "", department = [] }, doctors, departments] = await Promise.all([
    searchParams, getDoctors(), getDepartments(),
  ]);
  const query = Array.isArray(q) ? q[0] : q;
  const selected = [...new Set([department].flat().filter(Boolean))];
  const options = departments.map(({ id, name }) => ({
    id: String(id), name, count: doctors.filter(d => String(d.departmentId) === String(id)).length,
  })).sort((a, b) => Number(!a.count) - Number(!b.count) || a.name.localeCompare(b.name, "en"));

  return (
    <div className={`doctor-directory ${inter.className}`}>
      <Directory key={JSON.stringify([query, selected])} doctors={doctors} departments={options}
        initialQuery={query} initialSelection={selected} />
    </div>
  );
}
