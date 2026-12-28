"use client";

import { useState } from "react";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { control } from "@/components/admin/RecordAction";
import { pretty, useOptions } from "@/lib/admin";
import type { User } from "@/lib/auth";
import { managementIndex, readBiography, writeBiography } from "@/lib/staff";

interface Employee {
  id: number; user: User; department: string; designation: string; employmentType: string; shift: string;
  joiningDate: string; photoUrl?: string; description?: string; active: boolean;
}

const options = (values: string[]) => values.map(value => ({ value, label: pretty(value) }));
const path = (r: Employee) => "/employees/" + r.id;
const body = (v: Record<string, string>) => ({
  department: v.department.trim(), designation: v.designation.trim(), employmentType: v.employmentType, shift: v.shift,
  joiningDate: v.joiningDate, photoUrl: v.photoUrl.trim() || null, description: writeBiography(v),
});

export default function Page() {
  const users = useOptions("/admin/users", u => ({ value: u.id, label: u.name + " · " + pretty(u.role) + " #" + u.id }));
  const [department, setDepartment] = useState("");
  const [active, setActive] = useState(false);
  const [group, setGroup] = useState("");
  const rank = (r: Employee) => managementIndex(r.user.name);
  const order = (r: Employee) => rank(r) < 0 ? Number.MAX_SAFE_INTEGER : rank(r);
  const params = new URLSearchParams({ activeOnly: String(active) });
  if (department) params.set("department", department);
  const cfg: Config<Employee> = {
    title: "Employees", noun: "employee", subtitle: "Link an existing user to a staff profile. Manage login and contact details in Staff & users.",
    listPath: "/employees?" + params, idOf: r => r.id,
    filter: r => !group || (group === "management" ? rank(r) >= 0 : rank(r) < 0),
    sort: (a, b) => order(a) - order(b),
    columns: [
      { label: "Employee", cell: r => <>{r.user.name}<span className="block text-xs text-ink/65">{pretty(r.user.role)}</span></> },
      { label: "Department", cell: r => r.department },
      { label: "Designation", cell: r => r.designation },
      { label: "Shift", cell: r => pretty(r.shift) },
    ],
    toolbar: <>
      <label className="text-sm">Group<select className={control} value={group} onChange={e => setGroup(e.target.value)}>
        <option value="">All staff</option><option value="management">Management</option><option value="employees">Employees</option>
      </select></label>
      <label className="text-sm">Department<input className={control} value={department} placeholder="All departments"
        onChange={e => setDepartment(e.target.value)} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={active} onChange={e => setActive(e.target.checked)} />Active only</label>
    </>,
    view: r => <>
      <p>Account #{r.user.id} · {r.user.email} · {r.user.phone}</p>
      <p>{pretty(r.employmentType)} · Joined {r.joiningDate}</p>
      <p className="whitespace-pre-line">{r.description}</p>
      {r.photoUrl && /^https?:\/\//i.test(r.photoUrl) && <a href={r.photoUrl} target="_blank" rel="noopener noreferrer" className="text-navy-700 underline">View photo</a>}
    </>,
    fields: [
      { key: "userId", label: "User account", type: "select", options: users ?? [], required: true, createOnly: true },
      { key: "department", label: "Department", required: true },
      { key: "designation", label: "Designation", required: true },
      { key: "employmentType", label: "Employment type", type: "select", required: true, options: options(["FULL_TIME", "PART_TIME", "CONTRACT", "VISITING"]) },
      { key: "shift", label: "Shift", type: "select", required: true, options: options(["MORNING", "EVENING", "NIGHT", "ROTATIONAL"]) },
      { key: "joiningDate", label: "Joining date", type: "date", required: true },
      { key: "photoUrl", label: "Photo URL", placeholder: "https://…" },
      { key: "qualifications", label: "Qualifications" },
      { key: "description", label: "Biography", type: "textarea" },
      { key: "additionalText", label: "Additional text", type: "textarea", hint: "Separate paragraphs with a blank line. Both text fields and qualifications are saved in the employee description." },
    ],
    toForm: r => ({ userId: String(r?.user.id ?? ""), department: r?.department ?? "", designation: r?.designation ?? "",
      employmentType: r?.employmentType ?? "", shift: r?.shift ?? "", joiningDate: r?.joiningDate ?? "",
      photoUrl: r?.photoUrl ?? "", ...readBiography(r?.description) }),
    createPath: "/employees", toCreate: v => ({ ...body(v), userId: Number(v.userId) }),
    updatePath: path, toUpdate: body, deletePath: path, isActive: r => r.active,
    toggle: (r, enabled) => ({ path: path(r) + "/status?active=" + enabled }),
  };
  return <ResourceManager cfg={cfg} />;
}
