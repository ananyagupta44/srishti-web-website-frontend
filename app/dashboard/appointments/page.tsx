import type { Metadata } from "next";
import AppointmentsView from "./AppointmentsView";

export const metadata: Metadata = { title: "My appointments | Srishti Hospital" };

export default function AppointmentsPage() {
  return <AppointmentsView />;
}