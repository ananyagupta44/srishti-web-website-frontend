"use client";
import { useState } from "react";
import Image from "next/image";
import { ShieldCheck } from "@/components/icons";

// Shows a logo from /public. If the file is missing, a neutral badge icon is shown instead of a broken image.
export default function LogoImage({ src, alt, className = "h-14 w-28" }: { src: string; alt: string; className?: string }) {
  const [bad, setBad] = useState(false);
  return (
    <span className={`relative flex items-center justify-center ${className}`}>
      {bad ? (
        <ShieldCheck role="img" aria-label={alt} size={36} className="text-navy-700" />
      ) : (
        <Image src={src} alt={alt} fill sizes="160px" className="object-contain" onError={() => setBad(true)} />
      )}
    </span>
  );
}
