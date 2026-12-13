"use client";
import { useState } from "react";
import Image from "next/image";
import DeptIcon from "@/components/DeptIcon";

const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Where it looks for a department's logo, in this order. Once you know how your files are named,
// delete the lines you do not need.
//   public/departments/logos/<id>.png        e.g. 3.png
//   public/departments/logos/<name>.png      e.g. cardiology.png, obstetrics-and-gynaecology.png
// .svg files work too. If none is found, the department's icon is shown instead.
const candidates = (id: string | number, name: string) => [
  `/departments/logos/${id}.png`,
  `/departments/logos/${id}.svg`,
  `/departments/logos/${slug(name)}.png`,
  `/departments/logos/${slug(name)}.svg`,
];

// A rounded tile for a department logo, with the department icon as a fallback.
export default function DeptLogo({ id, name, src, size = 112, className = "" }: { id: string | number; name: string; src?: string; size?: number; className?: string }) {
  const list = src ? [src] : candidates(id, name);
  const [i, setI] = useState(0);
  return (
    <span className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-xl ring-4 ring-white/25 ${className}`} style={{ width: size, height: size }}>
      {i < list.length ? (
        <Image key={list[i]} src={list[i]} alt={`${name} logo`} fill sizes={`${size}px`} className="object-contain p-3" onError={() => setI(n => n + 1)} />
      ) : (
        <span className="text-navy-700"><DeptIcon name={name} size={Math.round(size * 0.5)} /></span>
      )}
    </span>
  );
}
