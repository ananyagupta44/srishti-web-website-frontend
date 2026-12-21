"use client";

import { useState } from "react";
import DeptIcon from "@/components/DeptIcon";

export default function DeptLogo({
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
  const [failed, setFailed] = useState<string>();

  return (
    <span
      className={`relative flex shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-white shadow-xl ring-4 ring-white/25 ${className}`}
      style={{ width: size, height: size }}
    >
      {src && src !== failed ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={src}
          src={src}
          alt={`${name} logo`}
          className="h-full w-full object-contain p-2.5"
          onError={() => setFailed(src)}
        />
      ) : (
        <span className="text-navy-700">
          <DeptIcon name={name} size={Math.round(size * 0.5)} />
        </span>
      )}
    </span>
  );
}