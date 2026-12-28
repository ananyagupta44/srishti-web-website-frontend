"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, BriefcaseBusiness, CalendarDays, Check, GraduationCap, Share2 } from "lucide-react";
import DoctorPortrait from "./DoctorPortrait";
import type { Doctor } from "@/lib/data";

export default function DoctorCard({ doctor: d }: { doctor: Doctor }) {
  const [copied, setCopied] = useState(false);
  // Some designations include a long list of conditions. Keep the full text on the profile.
  const designation = d.designation?.replace(/\s*,\s*/g, ", ") || d.departmentName;
  const specialty = designation && designation.length > 65 ? designation.split(", ")[0] : designation;
  const profile = "/doctors/" + d.id;

  async function share() {
    const url = window.location.origin + profile;
    try {
      if (navigator.share) await navigator.share({ title: d.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* share cancelled */ }
  }

  return (
    <article className="directory-entry">
      <Link href={profile} tabIndex={-1} aria-hidden="true" className="self-start">
        <DoctorPortrait doctor={d} className="directory-portrait" />
      </Link>
      <div className="directory-bio min-w-0 wrap-anywhere">
        <div>
          <h2 className="leading-tight text-navy-900">
            <Link href={profile} className="underline-offset-4 hover:underline">{d.name}</Link>
          </h2>
          {specialty && <p className="mt-1 text-[#086e6b]" title={designation}>{specialty}</p>}
        </div>
        <div className="directory-facts">
          {d.qualification && <p><GraduationCap size={18} aria-hidden />{d.qualification.replace(/\s*,\s*/g, ", ")}</p>}
          {d.experienceYears != null && <p><BriefcaseBusiness size={16} aria-hidden />{d.experienceYears} {d.experienceYears === 1 ? "year" : "years"} of experience</p>}
        </div>
      </div>
      <div className="directory-actions">
        <Link href={`/appointments/new?doctor=${d.id}${d.departmentId ? `&department=${d.departmentId}` : ""}`}
          className="directory-book" aria-label={"Book appointment with " + d.name}>
          <CalendarDays size={17} aria-hidden /> Book appointment
        </Link>
        <Link href={profile} className="inline-flex items-center justify-center gap-1.5 py-2.5 text-navy-700 underline-offset-4 hover:underline">
          View profile <ArrowUpRight size={16} aria-hidden />
        </Link>
        <button type="button" onClick={share} aria-label={`Share ${d.name}'s profile`}
          className="grid size-10 place-items-center rounded-full text-navy-700 hover:bg-lilac-50">
          {copied ? <Check size={17} /> : <Share2 size={17} />}
        </button>
        <span className="sr-only" role="status">{copied ? "Link copied" : ""}</span>
      </div>
    </article>
  );
}
