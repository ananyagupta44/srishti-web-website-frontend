import { api, ApiError, BASE, listOf, MOCK_AUTH, tokenStore } from "./api";

export type DocCategory = "LAB" | "IMAGING" | "PRESCRIPTION" | "DISCHARGE" | "BILL" | "OTHER";

export interface PatientDocument {
  id: number | string; title: string; rawType: string; category: DocCategory;
  createdAt: string; uploadedBy?: string; fileName?: string; size?: number; mime?: string;
}

export const humanise = (s: string) => s.replace(/[_-]+/g, " ").trim().toLowerCase().replace(/^./, c => c.toUpperCase());

// Types in the API: PRESCRIPTION, LAB_REPORT, DISCHARGE_SUMMARY, INSURANCE_CLAIM, OTHER.
// INSURANCE_CLAIM and OTHER fall into "Document", and show their own name as the label.
export function categoryOf(type: string): DocCategory {
  const t = type.toLowerCase();
  if (/prescri/.test(t)) return "PRESCRIPTION";
  if (/discharge/.test(t)) return "DISCHARGE";
  if (/bill|invoice|receipt/.test(t)) return "BILL";
  if (/radio|imag|x-?ray|scan|usg|sonograph|mri/.test(t)) return "IMAGING";
  if (/report|lab|blood|patholog|test/.test(t)) return "LAB";
  return "OTHER";
}

const safeDecode = (s: string) => { try { return decodeURIComponent(s); } catch { return s; } };

/* eslint-disable @typescript-eslint/no-explicit-any */
// Matches PatientDocumentResponseDTO: id, patientId, uploadedById, documentType, originalFilename,
// contentType, fileSize, createdAt. There is no title field, so the title comes from the file name.
export function toDocument(r: Record<string, any>): PatientDocument {
  const rawType = String(r.documentType ?? r.document_type ?? r.type ?? "OTHER");
  const file = String(r.originalFilename ?? r.fileName ?? r.file_name ?? r.file ?? "").split("?")[0].split("/").pop() ?? "";
  const base = file ? safeDecode(file).replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim().replace(/^./, c => c.toUpperCase()) : "";
  const byPatient = r.uploadedById != null && r.patientId != null ? String(r.uploadedById) === String(r.patientId) : undefined;
  return {
    id: r.id,
    title: r.title ?? r.name ?? (base || humanise(rawType)),
    rawType,
    category: categoryOf(rawType),
    createdAt: String(r.createdAt ?? r.created_at ?? ""),
    uploadedBy: byPatient === undefined ? (r.uploadedByName ?? undefined) : byPatient ? "You" : "Srishti Hospital",
    fileName: file || undefined,
        size: r.fileSize != null && Number.isFinite(Number(r.fileSize)) ? Number(r.fileSize) : undefined,
    mime: r.contentType ?? undefined,
  };
}

// Sample data for design preview
function mockDocuments(): PatientDocument[] {
  const ago = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();  
  const d = (id: number, title: string, rawType: string, days: number, uploadedBy: string): PatientDocument =>
    ({ id, title, rawType, category: categoryOf(rawType), createdAt: ago(days), uploadedBy, size: 90_000 + id * 61_000, mime: "application/pdf" });
  return [
    d(1, "Complete Blood Count (CBC)", "LAB_REPORT", 2, "Srishti Hospital"),
    d(2, "Thyroid Function Test", "LAB_REPORT", 2, "Srishti Hospital"),
    d(3, "X-Ray Chest", "OTHER", 9, "Srishti Hospital"),
    d(4, "USG Abdomen", "OTHER", 9, "Srishti Hospital"),
    d(5, "Prescription", "PRESCRIPTION", 16, "Srishti Hospital"),
    d(6, "ECG", "OTHER", 40, "Srishti Hospital"),
    d(7, "Discharge summary", "DISCHARGE_SUMMARY", 45, "Srishti Hospital"),
    d(8, "Insurance claim form", "INSURANCE_CLAIM", 70, "You"),
  ];
}

// GET /api/patients/{patientId}/documents (returns a page, so listOf reads its content list)
export async function loadDocuments(patientId: number | string): Promise<PatientDocument[]> {
  if (MOCK_AUTH) return mockDocuments();
  const path = "/patients/" + encodeURIComponent(String(patientId)) + "/documents?size=100&sort=createdAt,desc";
  const files: PatientDocument[] = [];
  let page = 0;
  let pages = 1;
  while (page < pages) {
    const raw = await api<{ totalPages?: number; page?: { totalPages?: number } }>(path + "&page=" + page);
    files.push(...listOf<Record<string, unknown>>(raw).map(toDocument));
    pages = raw?.totalPages ?? raw?.page?.totalPages ?? 1;
    page++;
  }
  return files;
}

// ---------- Download ----------
const safeName = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "report";
const extOf = (type: string) => (type.includes("pdf") ? "pdf" : type.includes("jpeg") ? "jpg" : type.includes("png") ? "png" : "bin");

function triggerDownload(url: string, name: string) {
  const a = document.createElement("a");
  a.href = url; a.download = name; a.rel = "noopener";
  document.body.appendChild(a); a.click(); a.remove();
}
function saveBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  triggerDownload(url, name);
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// GET /api/documents/{id}/download returns the file itself. It needs the login token, so a plain link
// will not work. A JSON reply with a short-lived link is handled too, in case your team adds one.
export async function downloadDocument(doc: PatientDocument) {
  if (MOCK_AUTH) {
    saveBlob(new Blob([`Sample file for design preview.\n${doc.title}\n`], { type: "text/plain" }), `${safeName(doc.title)}.txt`);
    return;
  }
  const token = tokenStore.get();
  const res = await fetch(`${BASE}/documents/${encodeURIComponent(String(doc.id))}/download`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) {
    throw new ApiError(res.status, res.status === 403 || res.status === 404 ? "This file is not available to download." : "The download failed. Please try again.");
  }
  const type = res.headers.get("content-type") ?? "";

  if (type.includes("application/json")) {
    const body = await res.json().catch(() => null);
    const url = body?.url ?? body?.link ?? body?.downloadUrl ?? body?.download_url;
    if (typeof url !== "string" || !/^https?:\/\//i.test(url)) throw new ApiError(502, "The download failed. Please try again.");
    triggerDownload(url, doc.fileName ?? safeName(doc.title));
    return;
  }

  const blob = await res.blob();
  const m = (res.headers.get("content-disposition") ?? "").match(/filename\*?=(?:UTF-8'')?"?([^";]+)"?/i);
  saveBlob(blob, m ? safeDecode(m[1]) : (doc.fileName ?? `${safeName(doc.title)}.${extOf(type)}`));
}