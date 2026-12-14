import { BASE, listOf, MOCK_AUTH } from "./api";

// Home nursing: services (public) and the logged-in user's requests.
// Endpoints: GET /home-nursing-services, POST /home-nursing-requests, GET /home-nursing-requests/my

export interface NursingService { id: number | string; name: string; description: string; price?: number }
export type NursingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export interface NursingRequest {
  id: number | string; serviceName: string; servicePrice?: number; address: string;
  preferredDate?: string; preferredTimeSlot?: string; status: NursingStatus; createdAt?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */
const num = (v: unknown) => (v == null || v === "" || !Number.isFinite(Number(v)) ? undefined : Number(v));

export const toNursingService = (r: any): NursingService => ({
  id: r.id, name: String(r.name ?? ""), description: String(r.description ?? ""), price: num(r.price),
});

export const toNursingRequest = (r: any): NursingRequest => ({
  id: r.id, serviceName: r.service?.name ?? "Home nursing", servicePrice: num(r.service?.price), address: String(r.address ?? ""),
  preferredDate: r.preferredDate ?? undefined, preferredTimeSlot: r.preferredTimeSlot ?? undefined,
  status: String(r.status ?? "PENDING").toUpperCase() as NursingStatus, createdAt: r.createdAt ?? undefined,
});

// Only used when the mock flag is on (same flag as lib/data.ts)
const MOCK_SERVICES: NursingService[] = [
  { id: 1, name: "Nurse visits", description: "A trained nurse at your home for routine care.", price: 750 },
  { id: 2, name: "Injections and IV drips", description: "Given at home, as prescribed by your doctor." },
  { id: 3, name: "Wound care", description: "Dressings and care after surgery or injury." },
  { id: 4, name: "Vital checks", description: "Regular checks of BP, sugar, temperature and oxygen." },
  { id: 5, name: "Elderly care", description: "Help with daily care for older family members." },
];

const USE_MOCK = MOCK_AUTH || process.env.USE_MOCK_DATA === "true";

// Returns [] on any failure, so the page never shows made-up services
export async function getHomeNursingServices(): Promise<NursingService[]> {
  if (USE_MOCK) return MOCK_SERVICES;
  try {
    const r = await fetch(`${BASE}/home-nursing-services?activeOnly=true`, { cache: "no-store" });
    return r.ok ? listOf<any>(await r.json()).map(toNursingService) : [];
  } catch {
    return [];
  }
}
