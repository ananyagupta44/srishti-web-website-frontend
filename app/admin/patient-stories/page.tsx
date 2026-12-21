"use client";

import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { pretty, useOptions } from "@/lib/admin";
import { ApiError } from "@/lib/api";

interface Story {
  id: number; patientName: string; treatment: string; departmentId?: number; departmentName?: string;
  quote: string; posterUrl: string; videoUrl: string; durationSeconds?: number;
  consentGiven: boolean; active: boolean; displayOrder: number; publishedAt?: string;
}

function payload(v: Record<string, string>) {
  const active = v.active === "true";
  const consentGiven = v.consentGiven === "true";
  if (active && !consentGiven) throw new ApiError(400, "Patient consent is required to publish. Uncheck Publish to save privately.");
  if (!v.departmentId && !v.departmentName.trim()) throw new ApiError(400, "Select a department or enter its name.");
  if (v.patientName.length > 100 || v.quote.length > 160) throw new ApiError(400, "Use up to 100 characters for the display name and 160 for the quote.");
  if (![v.posterUrl, v.videoUrl].every(value => /^https:\/\/[^\s/]+/i.test(value.trim()))) {
    throw new ApiError(400, "Use HTTPS links for the poster and video.");
  }
  return {
    patientName: v.patientName.trim(), treatment: v.treatment.trim(), quote: v.quote.trim(),
    departmentId: v.departmentId ? Number(v.departmentId) : undefined, departmentName: v.departmentId ? undefined : v.departmentName.trim(),
    posterUrl: v.posterUrl.trim(), videoUrl: v.videoUrl.trim(), durationSeconds: v.durationSeconds ? Number(v.durationSeconds) : undefined,
    displayOrder: Number(v.displayOrder || 0), publishedAt: v.publishedAt || undefined, consentGiven, active,
  };
}

const path = (r: Story) => "/patient-stories/" + r.id;

export default function Page() {
  const departments = useOptions("/departments?activeOnly=false", d => ({ value: d.id, label: pretty(d.name) }));
  const cfg: Config<Story> = {
    title: "Patient stories", noun: "story", subtitle: "Only publish a story with the patient’s consent.",
    listPath: "/patient-stories?activeOnly=false&size=25", idOf: r => r.id,
    columns: [
      { label: "Order", cell: r => r.displayOrder },
      { label: "Display name", cell: r => r.patientName },
      { label: "Treatment", cell: r => r.treatment },
      { label: "Consent", cell: r => r.consentGiven ? "Given" : "Missing" },
    ],
    view: r => <><p>{r.departmentName}</p><p>{r.quote}</p><p className="break-all">{r.videoUrl}</p></>,
    fields: [
      { key: "patientName", label: "Patient display name", required: true },
      { key: "treatment", label: "Treatment", required: true },
      { key: "departmentId", label: "Department", type: "select", options: departments ?? [] },
      { key: "departmentName", label: "Department name if unlisted" },
      { key: "quote", label: "Quote", type: "textarea", required: true },
      { key: "posterUrl", label: "Poster URL (HTTPS)", required: true },
      { key: "videoUrl", label: "Video URL (HTTPS)", required: true },
      { key: "durationSeconds", label: "Duration in seconds", type: "number" },
      { key: "displayOrder", label: "Display order", type: "number" },
      { key: "publishedAt", label: "Publication date (optional)", placeholder: "2026-12-21T09:00:00+05:30" },
      { key: "consentGiven", label: "Patient consent has been obtained", type: "checkbox" },
      { key: "active", label: "Publish story", type: "checkbox" },
    ],
    toForm: r => ({ patientName: r?.patientName ?? "", treatment: r?.treatment ?? "", departmentId: String(r?.departmentId ?? ""),
      departmentName: r?.departmentName ?? "", quote: r?.quote ?? "", posterUrl: r?.posterUrl ?? "", videoUrl: r?.videoUrl ?? "",
      durationSeconds: String(r?.durationSeconds ?? ""), displayOrder: String(r?.displayOrder ?? 0), publishedAt: r?.publishedAt ?? "",
      active: String(r?.active ?? false), consentGiven: String(r?.consentGiven ?? false) }),
    isActive: r => r.active, createPath: "/patient-stories", toCreate: payload, updatePath: path, toUpdate: payload, deletePath: path,
  };
  return <ResourceManager cfg={cfg} />;
}
