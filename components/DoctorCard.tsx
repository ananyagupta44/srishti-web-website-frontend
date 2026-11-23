"use client";
import Link from "next/link";
import { useId, useState } from "react";
import { Briefcase, Check, CircleCheck, GraduationCap, Languages, CalendarDays, Share2 } from "lucide-react";
import DoctorAvatar from "./DoctorAvatar";
import type { Doctor } from "@/lib/data";

type Tab = "spec" | "qual";

export default function DoctorCard({ doctor: d }: { doctor: Doctor }) {
  const [tab, setTab] = useState<Tab>("spec");
  const [copied, setCopied] = useState(false);
  const uid = useId();

  async function share() {
    const url = `${window.location.origin}/doctors/${d.id}`;
    try {
      if (navigator.share) await navigator.share({ title: d.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      }
    } catch { /* share cancelled */ }
  }

  const tabBtn = (t: Tab, label: string) => (
    <button role="tab" id={`${uid}-${t}`} aria-selected={tab === t} aria-controls={`${uid}-panel`} onClick={() => setTab(t)}
      className={`border-b-2 pb-2 text-sm font-semibold transition-colors ${tab === t ? "border-lilac-500 text-lilac-600" : "border-transparent text-ink/70 hover:text-navy-700"}`}>
      {label}
    </button>
  );

  const qualItems = [
    d.qualification && { icon: GraduationCap, text: d.qualification },
    d.experienceYears != null && { icon: Briefcase, text: `${d.experienceYears} years of experience` },
    d.languages?.length && { icon: Languages, text: d.languages.join(", ") },
    d.availableDays?.length && { icon: CalendarDays, text: `Available: ${d.availableDays.join(", ")}` },
  ].filter(Boolean) as { icon: typeof Briefcase; text: string }[];

  return (
    <article className="relative flex h-full flex-col rounded-2xl bg-white pb-12 shadow-sm ring-1 ring-navy-700/10 transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.2)]">
      {/* Top: photo, name, department */}
      <div className="border-b border-navy-700/10 p-6">
        <div className="flex gap-5">
          <span className="h-fit rounded-full bg-white p-1 shadow-md"><DoctorAvatar name={d.name} image={d.image} size={88} /></span>
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-3xl font-bold leading-tight text-navy-700">{d.name}</h2>
              <button onClick={share} aria-label={`Share ${d.name}'s profile`}
                className="-mr-2 -mt-1 rounded-full p-2 text-navy-700 transition hover:bg-lilac-50">
                {copied ? <Check size={20} aria-hidden="true" /> : <Share2 size={20} strokeWidth={1.8} aria-hidden="true" />}
              </button>
            </div>
            {d.designation && <p className="mt-1 text-sm text-ink/70">{d.designation}</p>}
            <hr className="my-3 w-full border-0 border-t border-lilac-500" />
            <p className="flex flex-wrap items-center gap-x-3 text-sm text-ink">
              {d.departmentName}
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-ink/25" />
              <Link href={`/doctors/${d.id}`} className="font-semibold text-lilac-600 hover:underline">View profile</Link>
            </p>
          </div>
        </div>
        <span className="sr-only" role="status">{copied ? "Link copied" : ""}</span>
      </div>

      {/* Tabs */}
      <div className="flex flex-1 flex-col px-6 pt-5">
        <div role="tablist" aria-label={`${d.name} details`} className="flex gap-6 border-b border-navy-700/10">
          {tabBtn("spec", "Specialisation and expertise")}
          {tabBtn("qual", "Qualification")}
        </div>

        <div role="tabpanel" id={`${uid}-panel`} aria-labelledby={`${uid}-${tab}`} tabIndex={0}
          className="mt-5 h-56 overflow-y-auto pr-2 [scrollbar-color:var(--color-lilac-500)_transparent] [scrollbar-width:thin]">
          {tab === "spec" ? (
            d.specializations?.length ? (
              <ul className="grid grid-cols-2 gap-x-4 gap-y-4">
                {d.specializations.map(s => (
                  <li key={s} className="flex items-start gap-2 text-sm leading-snug text-ink/85">
                    <CircleCheck size={18} strokeWidth={1.6} className="mt-px shrink-0 text-lilac-600" aria-hidden="true" />{s}
                  </li>
                ))}
              </ul>
            ) : <p className="text-sm text-ink/60">Specialisation details will be added soon.</p>
          ) : qualItems.length ? (
            <ul className="space-y-4">
              {qualItems.map(q => (
                <li key={q.text} className="flex items-start gap-3 text-sm leading-snug text-ink/85">
                  <q.icon size={18} strokeWidth={1.6} className="mt-px shrink-0 text-lilac-600" aria-hidden="true" />{q.text}
                </li>
              ))}
            </ul>
          ) : <p className="text-sm text-ink/60">Qualification details will be added soon.</p>}
        </div>
      </div>

      {/* Button overlapping the bottom edge */}
      <Link href={`/appointments/new?doctor=${d.id}${d.departmentId ? `&department=${d.departmentId}` : ""}`}
        className="absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-navy-700 px-8 py-3.5 font-semibold text-white shadow-lg transition hover:bg-navy-900">
        Book appointment
      </Link>
    </article>
  );
}