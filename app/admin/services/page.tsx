"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { inr, pretty, useOptions } from "@/lib/admin";

interface Svc { id: number; name: string; type: string; description?: string; price?: number; departmentName?: string; active: boolean }
const body = (v: Record<string, string>) => ({
  name: v.name.trim(), type: v.type, description: v.description.trim() || undefined,
  price: v.price ? Number(v.price) : undefined, departmentId: v.departmentId ? Number(v.departmentId) : undefined,
});

export default function Page() {
  const depts = useOptions("/departments?activeOnly=false", d => ({ value: d.id, label: pretty(d.name) }));
  const cfg: Config<Svc> = {
    title: "Services", subtitle: "Tests and treatments patients can book.", noun: "service",
    listPath: "/hospital-services?activeOnly=false", idOf: r => r.id, sort: (a, b) => a.name.localeCompare(b.name),
    columns: [
      { label: "Name", cell: r => r.name },
      { label: "Type", cell: r => pretty(r.type) },
      { label: "Price", cell: r => inr(r.price) },
      { label: "Department", cell: r => pretty(r.departmentName) || "—" },
    ],
    fields: [
      { key: "name", label: "Name", required: true },
      { key: "type", label: "Type", type: "select", required: true, options: [{ value: "TEST", label: "Test" }, { value: "TREATMENT", label: "Treatment" }, { value: "OTHER", label: "Other (not shown on the website)" }] },
      { key: "price", label: "Price in ₹ (optional)", type: "number" },
      { key: "departmentId", label: "Department (optional)", type: "select", options: depts ?? [] },
      { key: "description", label: "Description", type: "textarea" },
    ],
    toForm: r => ({ name: r?.name ?? "", type: r?.type ?? "TEST", price: r?.price != null ? String(r.price) : "", departmentId: "", description: r?.description ?? "" }),
    createPath: "/hospital-services", toCreate: body,
    updatePath: r => `/hospital-services/${r.id}`, toUpdate: body,
    adminDelete: true, deletePath: r => `/hospital-services/${r.id}`,
    isActive: r => r.active, toggle: (r, a) => ({ path: `/hospital-services/${r.id}/status?active=${a}` }),
  };
  return <ResourceManager cfg={cfg} />;
}