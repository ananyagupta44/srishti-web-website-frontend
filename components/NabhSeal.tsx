import Image from "next/image";

const CSS = `
@keyframes nabh-shine{0%,55%{transform:translateX(-140%) skewX(-20deg)}100%{transform:translateX(260%) skewX(-20deg)}}
@media (prefers-reduced-motion:reduce){.nabh-shine{display:none}}
`;

// The NABH logo as a polished seal: gradient ring, glow, richer colour and a slow shine.
// Needs the logo at public/logos/nabh.png
export default function NabhSeal({ size = 56, className = "" }: { size?: number; className?: string }) {
  return (
    <span className={`relative inline-flex shrink-0 rounded-full bg-gradient-to-br from-lilac-500 via-lilac-200 to-navy-700 p-[3px] shadow-[0_8px_24px_rgba(13,69,128,0.4)] ${className}`}
      style={{ width: size, height: size }}>
      <style>{CSS}</style>
      <span className="relative block h-full w-full overflow-hidden rounded-full bg-white">
        <Image src="/logos/nabh.png" alt="NABH accredited" fill sizes={`${size}px`} className="object-contain p-[2px]" style={{ filter: "saturate(1.3) contrast(1.06)" }} />
        <span aria-hidden="true" className="nabh-shine pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/80 to-transparent"
          style={{ animation: "nabh-shine 5s ease-in-out infinite" }} />
      </span>
    </span>
  );
}
