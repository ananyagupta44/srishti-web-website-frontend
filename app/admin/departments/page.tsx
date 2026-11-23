"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { DEPARTMENT_ENUMS, pretty } from "@/lib/admin";

interface Dept { id: number; name: string; description?: string; imageUrl?: string; active: boolean }
const body = (v: Record<string, string>) => ({ name: v.name, description: v.description.trim() || undefined, imageUrl: v.imageUrl.trim() || undefined });

const cfg: Config<Dept> = {
  title: "Departments", subtitle: "The specialities patients can choose from.", noun: "department",
  listPath: "/departments?activeOnly=false", idOf: r => r.id,
  columns: [{ label: "Name", cell: r => pretty(r.name) }, { label: "Description", cell: r => r.description || "—", className: "max-w-sm truncate" }],
  fields: [
    { key: "name", label: "Department", type: "select", required: true, options: DEPARTMENT_ENUMS.map(v => ({ value: v, label: pretty(v) })), hint: "Only these twelve names are accepted by the system." },
    { key: "description", label: "Description", type: "textarea" },
    { key: "imageUrl", label: "Image link (optional)", placeholder: "https://…" },
  ],
  toForm: r => ({ name: r?.name ?? "", description: r?.description ?? "", imageUrl: r?.imageUrl ?? "" }),
  createPath: "/departments", toCreate: body,
  updatePath: r => `/departments/${r.id}`, toUpdate: body,
  deletePath: r => `/departments/${r.id}`,
  isActive: r => r.active, toggle: (r, a) => ({ path: `/departments/${r.id}/status?active=${a}` }),
};

export default function Page() { return <ResourceManager cfg={cfg} />; }