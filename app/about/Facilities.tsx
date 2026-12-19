"use client";
import Image from "next/image";
import { useState } from "react";
import { Armchair, BedDouble, Crown, HeartPulse, Laptop, Microscope, Pill, ShieldCheck, Sofa, Stethoscope, Syringe, type LucideIcon } from "lucide-react";

interface Facility { title: string; icon: LucideIcon; image?: string }

// Photos go in /public/about/ with these file names (landscape, about 1200x900).
// Tiles without a photo, or whose photo is missing, show an icon panel instead.
const FACILITIES: Facility[] = [
  { title: "Spacious inpatient rooms", icon: BedDouble, image: "/about/general-ward.jpg" },
  { title: "Super Deluxe Rooms", icon: Sofa, image: "/about/super-deluxe.jpeg" },
  { title: "Suite Rooms", icon: Crown, image: "/about/suite-room.jpeg" },
  { title: "Modern operation theatres", icon: Syringe, image: "/about/ot.jpg" },
  { title: "Emergency and critical-care facilities", icon: HeartPulse, image: "/about/emergency.jpg" },
  { title: "Dedicated consultation and procedure areas", icon: Stethoscope },
  { title: "Advanced diagnostic support", icon: Microscope, image: "/about/x-ray.jpg" },
  { title: "Infection-control systems", icon: ShieldCheck },
  { title: "Comfortable waiting and visitor areas", icon: Armchair, image: "/about/reception.jpg" },
  { title: "Pharmacy and ambulance services", icon: Pill, image: "/about/pharmacy.jpeg" },
  { title: "Digital patient-record and hospital-management systems", icon: Laptop},
];

function Tile({ f, i }: { f: Facility; i: number }) {
  const [failed, setFailed] = useState(false);
  const photo = f.image && !failed;
  const tone = ["bg-navy-700", "bg-navy-900", "bg-lilac-600"][i % 3];

  return (
    // First tile is double width: 11 tiles + 1 extra cell = 12, so the grid has no gaps
    <li className={`group relative isolate overflow-hidden rounded-3xl transition-shadow duration-300 hover:shadow-[0_14px_36px_rgba(13,69,128,0.35)] ${tone} ${i === 0 ? "sm:col-span-2" : ""}`}>
      {photo ? (
        <Image src={f.image!} alt="" fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          onError={() => setFailed(true)} className="object-cover transition duration-700 group-hover:scale-105" />
      ) : (
        <>
          <span aria-hidden="true" className="absolute -right-10 -top-10 h-48 w-48 rounded-full border-[18px] border-white/10" />
          <f.icon size={96} strokeWidth={1.2} aria-hidden="true" className="absolute right-6 top-6 text-white/20" />
        </>
      )}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/20 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end gap-3 p-6 text-white">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/15"><f.icon size={22} aria-hidden="true" /></span>
        <h3 className="font-display text-2xl font-bold leading-tight">{f.title}</h3>
      </div>
    </li>
  );
}

export default function Facilities() {
  return (
    <ul className="mt-12 grid auto-rows-[240px] gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {FACILITIES.map((f, i) => <Tile key={f.title} f={f} i={i} />)}
    </ul>
  );
}