"use server";
import { getDoctor, getDoctorSlots, type DaySlots } from "@/lib/data";

export async function fetchSlots(doctorId: string): Promise<DaySlots[]> {
  const d = await getDoctor(doctorId);
  return d ? getDoctorSlots(d, 10) : [];
}