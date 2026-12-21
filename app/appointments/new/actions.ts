"use client";
// Availability uses the signed-in patient's token from the browser.
import { getDoctor } from "@/lib/data";
import { getAvailability, type DaySlots } from "@/lib/slots";

export async function fetchSlots(doctorId: string): Promise<DaySlots[]> {
  const d = await getDoctor(doctorId);
  return d?.userId != null ? getAvailability(d.userId, 10) : [];
}