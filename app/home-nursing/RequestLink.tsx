"use client";
import type { ReactNode } from "react";

// Scrolls to the request form and tells it which service to pre-select.
export default function RequestLink({ service, className, children }: { service: string; className?: string; children: ReactNode }) {
  return (
    <a href="#request" className={className}
      onClick={() => window.dispatchEvent(new CustomEvent("nursing:service", { detail: service }))}>
      {children}
    </a>
  );
}
