import { doctorPhotoUrl } from "./doctorPhotoUrl";
import { publicDoctors } from "./staff";
import { BASE, listOf, MOCK_AUTH } from "./api";
import {  MOCK_DEPARTMENTS, MOCK_DOCTORS, MOCK_SERVICES, MOCK_FAQS} from "./mock";

const MOCK_DOCS: Doctor[] = MOCK_DOCTORS.map(d => ({ ...d, userId: d.userId ?? d.id }));

export interface Dept { id: number | string; name: string; description?: string; image?: string }

// TEST = LAB_TEST or IMAGING, TREATMENT = PROCEDURE. Packages come from /packages and their ids look like "p-1".
export type ServiceKind = "TEST" | "TREATMENT" | "CONSULTATION" | "PACKAGE";
export interface ServiceItem {
  id: number | string; name: string; type: ServiceKind; apiType?: string;
  description?: string; price?: number; includes?: string[]; audience?: string; departmentId?: number | string; userId?: number | string;
}

export interface Doctor {
  userId?: number | string;
  id: number | string; name: string; designation?: string; departmentId?: number | string; departmentName?: string;
  qualification?: string; experienceYears?: number; languages?: string[]; availableDays?: string[];
  about?: string; image?: string; specializations?: string[]; highlights?: string[]; milestones?: string[];
  articles?: { title: string; source?: string; url?: string }[]; media?: { title: string; url?: string }[];
}

// One flag now switches everything: NEXT_PUBLIC_MOCK_AUTH. The old USE_MOCK_DATA still works too.
const USE_MOCK = MOCK_AUTH || process.env.USE_MOCK_DATA === "true";

/* eslint-disable @typescript-eslint/no-explicit-any */
const num = (v: unknown) => (v == null || v === "" || !Number.isFinite(Number(v)) ? undefined : Number(v));
const SMALL = new Set(["and", "of", "the", "for", "in"]);

// The API sends names in capitals ("CARDIOLOGY"). Show them as "Cardiology".
function niceName(s: string) {
  if (!s) return s;
  const t = s.replace(/_/g, " ").trim();
  if (t !== t.toUpperCase()) return t;
  if (!/\s/.test(t) && t.length <= 4) return t; // ENT, ICU
  return t.toLowerCase().split(" ").map((w, i) => (i > 0 && SMALL.has(w) ? w : w.charAt(0).toUpperCase() + w.slice(1))).join(" ");
}

// "Includes A, B, and C." -> ["A", "B", "C"]. Packages have no list field yet, only a description.
function parseIncludes(text?: string): string[] | undefined {
  const m = text?.trim().match(/^includes?\s*:?\s*([\s\S]+)$/i);
  if (!m) return undefined;
  const items = m[1].replace(/\.\s*$/, "").split(/\s*,\s*(?:and\s+)?|\s+and\s+/i).map(s => s.trim()).filter(Boolean);
  return items.length >= 2 ? items : undefined;
}

const toDept = (r: any): Dept => ({
  id: r.id, name: niceName(String(r.name ?? "")), description: r.description || undefined, image: r.imageUrl ?? r.image_url ?? undefined,
});


const toService = (r: any): ServiceItem | null => {
  const apiType = String(r.type ?? "").toUpperCase();
  const type: ServiceItem["type"] | undefined =
    apiType === "TEST" || apiType === "LAB_TEST" || apiType === "IMAGING" ? "TEST"
      : apiType === "TREATMENT" || apiType === "PROCEDURE" ? "TREATMENT"
        : apiType === "CONSULTATION" ? "CONSULTATION"
          : undefined;
  if (!type) return null;
  return {
    id: r.id, name: r.name, type, apiType,
    description: r.description || undefined, price: num(r.price), departmentId: r.departmentId ?? r.department_id ?? undefined,
  };
};

const toPackage = (r: any): ServiceItem => {
  const includes = parseIncludes(r.description);
  return { id: `p-${r.id}`, name: r.name, type: "PACKAGE", price: num(r.price), includes, description: includes ? undefined : r.description || undefined };
};

// Field names follow the API sample (snake_case), with camelCase as a fallback
const toDoctor = (r: any): Doctor => {
  const spec: string | undefined = r.specialization || undefined;
  const dept = r.department_name ?? r.departmentName;
  return {
    id: r.id, name: r.name ?? r.user_name ?? r.userName ?? "Doctor", designation: spec, specializations: spec ? [spec] : undefined,
    userId: r.user_id ?? r.userId ?? undefined,
    qualification: r.qualification || undefined, experienceYears: num(r.experience),
    departmentId: r.department_id ?? r.departmentId ?? undefined, departmentName: dept ? niceName(String(dept)) : undefined,
    image: doctorPhotoUrl(r.imageUrl ?? r.image_url ?? r.image),
  };
};

// Returns null on any failure, so pages never show made-up data
async function fetchRaw(path: string): Promise<unknown> {
  try {
    const r = await fetch(`${BASE}${path}`, { cache: "no-store" });
    return r.ok ? await r.json() : null;
  } catch {
    return null;
  }
}

export const getDepartments = async (): Promise<Dept[]> =>
  USE_MOCK ? MOCK_DEPARTMENTS : listOf<any>(await fetchRaw("/departments?activeOnly=true")).map(toDept);

export async function getDepartment(id: string): Promise<Dept | null> {
  if (USE_MOCK) return MOCK_DEPARTMENTS.find(d => String(d.id) === id) ?? null;
  const r = await fetchRaw(`/departments/${encodeURIComponent(id)}`);
  return r ? toDept(r) : null;
}

// The catalogue: tests, treatments and (optionally) health packages. Consultations are not listed here.
export async function getServices(includePackages = true): Promise<ServiceItem[]> {
  if (USE_MOCK) return MOCK_SERVICES.filter(s => includePackages || s.type !== "PACKAGE");
  const [svc, pk] = await Promise.all([fetchRaw("/hospital-services?activeOnly=true"), includePackages ? fetchRaw("/packages?activeOnly=true") : null]);
  const services = listOf<any>(svc).map(toService).filter((s): s is ServiceItem => !!s && (s.type === "TEST" || s.type === "TREATMENT"));
  return [...services, ...listOf<any>(pk).map(toPackage)];
}


export async function getService(id: string): Promise<ServiceItem | null> {
  if (id.startsWith("p-")) {
    if (USE_MOCK) return MOCK_SERVICES.find(s => String(s.id) === id) ?? null;
    const r = await fetchRaw(`/packages/${encodeURIComponent(id.slice(2))}`);
    return r ? toPackage(r) : null;
  }
  if (USE_MOCK) return MOCK_SERVICES.find(s => String(s.id) === id) ?? null;
  const r = await fetchRaw(`/hospital-services/${encodeURIComponent(id)}`);
  return r ? toService(r) : null;
}

// The API only filters doctors by name or specialization, so everything is fetched and filtered here
export async function getDoctors(f: { q?: string; department?: string } = {}): Promise<Doctor[]> {
  const list = USE_MOCK ? MOCK_DOCS : listOf<any>(await fetchRaw("/doctors")).map(toDoctor);
  const term = (f.q ?? "").trim().toLowerCase();
  return publicDoctors(list).filter(d =>
    (!f.department || String(d.departmentId) === f.department) &&
    (!term || [d.name, d.designation, d.departmentName, d.qualification].some(v => v?.toLowerCase().includes(term))),
  );
}

export async function getDoctor(id: string): Promise<Doctor | null> {
  if (USE_MOCK) return MOCK_DOCS.find(d => String(d.id) === id) ?? null;
  const r = await fetchRaw(`/doctors/${encodeURIComponent(id)}`);
  return r ? toDoctor(r) : null;
}

export interface Faq { id: number | string; question: string; answer: string; category: string }

const toFaq = (r: any): Faq => ({ id: r.faqId ?? r.id, question: r.question, answer: r.answer, category: r.category || "General" });

// GET /api/faqs (public, returns a page)
export async function getFaqs(): Promise<Faq[]> {
  if (USE_MOCK) return MOCK_FAQS;
  return listOf<any>(await fetchRaw("/faqs?size=100")).map(toFaq);
}
