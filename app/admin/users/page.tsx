"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty, useOptions } from "@/lib/admin";

interface U { id: number; name: string; email?: string; phone: string; role: string; departmentId?: number | null; departmentName?: string | null; active: boolean; deletedAt?: string | null; deletedBy?: string | null }
const ROLES = ["DOCTOR", "RECEPTION", "PATIENT", "ADMIN"].map(v => ({ value: v, label: pretty(v) }));

export default function Page() {
  const depts = useOptions("/departments?activeOnly=false", d => ({ value: d.id, label: pretty(d.name) }));
  const base = (v: Record<string, string>) => ({
    name: v.name.trim(), phone: v.phone.replace(/[\s-]/g, ""), email: v.email.trim(), role: v.role,
    departmentId: v.departmentId ? Number(v.departmentId) : undefined,
  });
  const cfg: Config<U> = {
    title: "Staff & users", subtitle: "Everyone who can log in. Create a doctor's account here before adding the doctor profile.", noun: "account",
    listPath: "/admin/users", idOf: r => r.id, sort: (a, b) => a.role.localeCompare(b.role) || a.name.localeCompare(b.name),
    columns: [
      { label: "Name", cell: r => r.name }, { label: "Mobile", cell: r => r.phone }, { label: "Role", cell: r => pretty(r.role) },
      { label: "Department", cell: r => pretty(r.departmentName) || "—" },
      { label: "Status", cell: r => (r.active ? "Active" : r.deletedAt ? `Deleted (${r.deletedBy ?? "—"})` : "Inactive") },
    ],
    view: r => <p>Email · {r.email || "None"}{r.deletedAt ? ` · Deleted ${new Date(r.deletedAt).toLocaleDateString()}` : ""}</p>,
    fields: [
      { key: "name", label: "Full name", required: true },
      { key: "phone", label: "Mobile number", type: "tel", required: true, hint: "With country code, for example +919876543210. They log in with this." },
      { key: "email", label: "Email", type: "email", required: true },
      { key: "role", label: "Role", type: "select", required: true, options: ROLES, hint: "New accounts can be Doctor or Reception." },
      { key: "departmentId", label: "Department (for doctors)", type: "select", options: depts ?? [] },
      { key: "active", label: "Account is active", type: "checkbox", editOnly: true },
    ],
    toForm: r => ({ name: r?.name ?? "", phone: r?.phone ?? "", email: r?.email ?? "", role: r?.role ?? "DOCTOR", departmentId: r?.departmentId != null ? String(r.departmentId) : "", active: String(r?.active ?? true) }),
    createPath: "/admin/users", toCreate: base,
    updatePath: r => `/admin/users/${r.id}`, toUpdate: v => ({ ...base(v), active: v.active === "true" }),
    deletePath: r => `/admin/users/${r.id}`,
    isActive: r => r.active, toggle: (r, a) => ({ path: `/admin/users/${r.id}/status?active=${a}` }),
  };
  return <ResourceManager cfg={cfg} />;
}