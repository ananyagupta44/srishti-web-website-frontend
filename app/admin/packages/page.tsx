"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { inr } from "@/lib/admin";

interface Pkg { id: number; name: string; description?: string; price?: number; active: boolean }

const cfg: Config<Pkg> = {
  title: "Packages", subtitle: "Health check-up packages shown on the Services page.", noun: "package",
  listPath: "/packages?activeOnly=false", idOf: r => r.id,
  columns: [{ label: "Name", cell: r => r.name }, { label: "Price", cell: r => inr(r.price) }, { label: "What it includes", cell: r => r.description || "—", className: "max-w-md truncate" }],
  fields: [
    { key: "name", label: "Name", required: true },
    { key: "price", label: "Price in ₹", type: "number", required: true },
    { key: "description", label: "What it includes", type: "textarea", hint: "Write it as: Includes Complete Blood Count (CBC), Lipid Profile and ECG. The website turns it into a checklist." },
  ],
  toForm: r => ({ name: r?.name ?? "", price: r?.price != null ? String(r.price) : "", description: r?.description ?? "" }),
  createPath: "/packages", toCreate: v => ({ name: v.name.trim(), price: Number(v.price), description: v.description.trim() || undefined }),
  updatePath: r => `/packages/${r.id}`, toUpdate: (v, r) => ({ name: v.name.trim(), price: Number(v.price), description: v.description.trim() || undefined, active: r.active }),
  deletePath: r => `/packages/${r.id}`,
  isActive: r => r.active, toggle: (r, a) => ({ path: `/packages/${r.id}/status?active=${a}` }),
};

export default function Page() { return <ResourceManager cfg={cfg} />; }