"use client";
import type { ReactNode } from "react";

// Scrolls to the enquiry form (#enquiry) and tells it which enquiry type to pre-select.
export default function ServiceLink({ kind, className, children }: { kind: string; className?: string; children: ReactNode }) {
  return (
    <a href="#enquiry" className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("enquiry:kind", { detail: kind }))}>
      {children}
    </a>
  );
}
