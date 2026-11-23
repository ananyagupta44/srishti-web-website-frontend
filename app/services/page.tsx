import type { Metadata } from "next";
import ServiceIndex from "./ServiceIndex";
import { getServices } from "@/lib/data";

export const instant = false;

export const metadata: Metadata = { title: "Packages, tests & treatments | Srishti Hospital" };

type SP = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export default async function ServicesPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const services = await getServices();
  return <ServiceIndex services={services} initial={{ type: one(sp.type), q: one(sp.q), collection: one(sp.collection) }} />;
}