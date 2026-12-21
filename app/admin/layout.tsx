import type { Metadata } from "next";
import { Suspense } from "react";
import AdminShell from "./AdminShell";

export const metadata: Metadata = { title: "Admin | Srishti Hospital", robots: { index: false, follow: false } };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell><Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense></AdminShell>;
}