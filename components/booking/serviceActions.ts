"use server";
import { getServiceCounts as counts, getServicesByIds as byIds, searchServiceCatalogue, type ServiceQuery } from "@/lib/serviceSearch";

// Server actions the booking screens call from the browser.
export async function searchServices(query: ServiceQuery) { return searchServiceCatalogue(query); }
export async function getServicesByIds(ids: string[]) { return byIds(ids); }
export async function getServiceCounts() { return counts(); }
