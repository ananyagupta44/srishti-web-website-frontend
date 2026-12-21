"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty } from "@/lib/admin";
import { resolveDeptLogo } from "@/lib/departmentLogos";
import DepartmentImage, { departmentBody } from "./DepartmentImage";

interface Dept { id: number; name: string; description?: string; imageUrl?: string; active: boolean }

const cfg: Config<Dept> = {
  title: "Departments", subtitle: "The specialities patients can choose from.", noun: "department",
  listPath: "/departments?activeOnly=false", idOf: r => r.id,
  columns: [{ label: "Name", cell: r => pretty(r.name) }, { label: "Description", cell: r => r.description || "—", className: "max-w-sm truncate" }],
  fields: [
    { key: "name", label: "Department", required: true, hint: "Enter a unique name up to 60 characters." },
    { key: "description", label: "Description", type: "textarea" },
  ],
  extraFields: row => <DepartmentImage current={row ? resolveDeptLogo(pretty(row.name), row.imageUrl) : undefined} />,
  toForm: r => ({ name: r?.name ?? "", description: r?.description ?? "", imageUrl: r?.imageUrl ?? "" }),
  createPath: "/departments", toCreate: departmentBody,
  updatePath: r => `/departments/${r.id}`, toUpdate: (values, _row, form) => departmentBody(values, form),
  adminDelete: true, deletePath: r => `/departments/${r.id}`,
  isActive: r => r.active, toggle: (r, a) => ({ path: `/departments/${r.id}/status?active=${a}` }),
};

export default function Page() { return <ResourceManager cfg={cfg} />; }