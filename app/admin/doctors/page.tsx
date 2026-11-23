
"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import Chip from "@/components/admin/Chip";
import { api } from "@/lib/api";
import { pretty, useOptions } from "@/lib/admin";

interface Doc { id: number; name: string; specialization?: string; qualification?: string; experience?: number; departmentId?: number; departmentName?: string; userId?: number; imageUrl?: string }
const norm = (r: any): Doc => ({
  id: r.id, name: r.name, specialization: r.specialization, qualification: r.qualification, experience: r.experience,
  departmentId: r.department_id ?? r.departmentId, departmentName: r.department_name ?? r.departmentName,
  userId: r.user_id ?? r.userId, imageUrl: r.imageUrl ?? r.image_url,
});
const base = (v: Record<string, string>) => ({
  name: v.name.trim(), specialization: v.specialization.trim(), qualification: v.qualification.trim() || undefined,
  experience: v.experience ? Math.round(Number(v.experience)) : undefined, departmentId: Number(v.departmentId),
});

export default function Page() {
  const depts = useOptions("/departments?activeOnly=false", d => ({ value: d.id, label: pretty(d.name) }));
  const accounts = useOptions("/admin/users", u => (u.role === "DOCTOR" ? { value: u.id, label: `${u.name} (${u.phone})` } : null));
  const cfg: Config<Doc> = {
    title: "Doctors", subtitle: "Doctor profiles shown on the website. A doctor needs a linked login account to be bookable.", noun: "doctor",
    listPath: "/doctors", normalise: norm, idOf: r => r.id, sort: (a, b) => a.name.localeCompare(b.name),
    columns: [
      { label: "Doctor", cell: r => r.name }, { label: "Speciality", cell: r => r.specialization || "—" },
      { label: "Department", cell: r => pretty(r.departmentName) || "—" }, { label: "Experience", cell: r => (r.experience != null ? `${r.experience} yrs` : "—") },
      { label: "Bookable", cell: r => (r.userId ? <Chip tone="good">Linked</Chip> : <Chip tone="warn">No login account</Chip>) },
    ],
    fields: [
      { key: "name", label: "Name", required: true, placeholder: "Dr. …" },
      { key: "specialization", label: "Speciality", required: true },
      { key: "qualification", label: "Qualification", placeholder: "MBBS, MS" },
      { key: "experience", label: "Years of experience", type: "number" },
      { key: "departmentId", label: "Department", type: "select", required: true, options: depts ?? [] },
      { key: "userId", label: "Login account", type: accounts && accounts.length ? "select" : "number", options: accounts ?? [], createOnly: true, hint: "The doctor's account from Staff & users. Without it patients cannot book this doctor online." },
      { key: "imageUrl", label: "Photo link (optional)", placeholder: "https://…", hint: "A public image link. Photo upload is not supported by the system yet." },
    ],
    toForm: r => ({ name: r?.name ?? "", specialization: r?.specialization ?? "", qualification: r?.qualification ?? "", experience: r?.experience != null ? String(r.experience) : "", departmentId: r?.departmentId != null ? String(r.departmentId) : "", userId: "", imageUrl: r?.imageUrl ?? "" }),
    createPath: "/doctors", toCreate: v => ({ ...base(v), userId: v.userId ? Number(v.userId) : undefined }),
    updatePath: r => `/doctors/${r.id}`, toUpdate: base,
    afterSave: async (v, saved, row) => {
      const url = v.imageUrl.trim();
      const id = row?.id ?? (saved as { id?: number } | null)?.id;
      if (url && url !== (row?.imageUrl ?? "") && id != null) await api(`/doctors/${id}/image`, { method: "PATCH", body: JSON.stringify({ imageUrl: url }) });
    },
    deletePath: r => `/doctors/${r.id}`,
  };
  return <ResourceManager cfg={cfg} />;
}