"use client";

import { useEffect, useState } from "react";
import DeptIcon from "@/components/DeptIcon";

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const candidates = (id: string | number, name: string, src?: string) =>
  [
    src,
    `/departments/logos/${id}.png`,
    `/departments/logos/${id}.svg`,
    `/departments/logos/${id}.webp`,
    `/departments/logos/${id}.jpg`,
    `/departments/logos/${slug(name)}.png`,
    `/departments/logos/${slug(name)}.svg`,
    `/departments/logos/${slug(name)}.webp`,
    `/departments/logos/${slug(name)}.jpg`,
  ].filter((v): v is string => Boolean(v));

export default function DeptLogo({
  id,
  name,
  src,
  size = 112,
  className = "",
}: {
  id: string | number;
  name: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const list = candidates(id, name, src);
  const [i, setI] = useState(0);

  useEffect(() => {
    setI(0);
  }, [id, name, src]);

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-xl ring-4 ring-white/25 ${className}`}
      style={{ width: size, height: size }}
    >
      {i < list.length ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={list[i]}
          src={list[i]}
          alt={`${name} logo`}
          className="h-full w-full object-contain p-2.5"
          onError={() => setI((n) => n + 1)}
        />
      ) : (
        <span className="text-navy-700">
          <DeptIcon name={name} size={Math.round(size * 0.5)} />
        </span>
      )}
    </span>
  );
}