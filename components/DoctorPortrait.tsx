"use client";
import { useState } from "react";
import type { Doctor } from "@/lib/data";

// Looks for doctor.image (from the API), then /public/doctors/{id}.jpg. Shows initials if neither loads.
export default function DoctorPortrait({ doctor, className = "" }: { doctor: Doctor; className?: string }) {
  const [failed, setFailed] = useState(false);
  const initials = doctor.name.replace(/^dr\.?\s+/i, "").split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();

  return (
    <div className={`overflow-hidden bg-gradient-to-b from-lilac-200 to-lilac-50 ${className}`}>
      {failed ? (
        <span aria-hidden="true" className="flex h-full w-full items-center justify-center font-display text-7xl italic text-navy-700/60">{initials}</span>
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          ref={el => { if (el && el.complete && el.naturalWidth === 0) setFailed(true); }}
          src={doctor.image || `/doctors/${doctor.id}.jpg`} alt="" loading="lazy" onError={() => setFailed(true)}
          className="h-full w-full object-cover object-top" />
      )}
    </div>
  );
}