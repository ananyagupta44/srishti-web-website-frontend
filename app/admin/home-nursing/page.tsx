"use client";

import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { inr } from "@/lib/admin";
import { ApiError } from "@/lib/api";
import Link from "next/link";

interface Service { id: number; name: string; description: string; price: number; active: boolean }
const path = (r: Service) => "/home-nursing-services/" + r.id;
function payload(v: Record<string, string>) {
  if (!Number.isFinite(Number(v.price)) || Number(v.price) < 0) throw new ApiError(400, "Enter a valid price.");
  return { name: v.name.trim(), description: v.description.trim(), price: Number(v.price) };
}

const cfg: Config<Service> = {
  title: "Home nursing", subtitle: "Manage the services available for home visits.", noun: "service",
  toolbar: <Link href="/admin/enquiries?nursing=1" className="text-navy-700 underline underline-offset-4">View home visit requests</Link>,
  listPath: "/home-nursing-services?activeOnly=false", idOf: r => r.id,
  columns: [
    { label: "Service", cell: r => r.name },
    { label: "Description", cell: r => r.description, className: "max-w-xs truncate" },
    { label: "Price", cell: r => inr(r.price) },
  ],
  fields: [
    { key: "name", label: "Service name", required: true },
    { key: "price", label: "Price (₹)", type: "number", required: true },
    { key: "description", label: "Description", type: "textarea", required: true },
  ],
  toForm: r => ({ name: r?.name ?? "", description: r?.description ?? "", price: String(r?.price ?? "") }),
  createPath: "/home-nursing-services", toCreate: payload, updatePath: path, toUpdate: payload,
  isActive: r => r.active, toggle: (r, active) => ({ path: path(r) + "/status?active=" + active }), deletePath: path,
};

export default function Page() {
  return <ResourceManager cfg={cfg} />;
}
