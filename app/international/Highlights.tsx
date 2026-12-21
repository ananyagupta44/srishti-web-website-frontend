"use client";
import { useCare } from "./language";
import { BedDouble, Siren } from "@/components/icons";
import NabhSeal from "@/components/NabhSeal";

// Three headline facts, shown right under the map.
// Add the NABH logo file at public/logos/nabh.png
export default function Highlights() {
  const { tr } = useCare();
  return (
    <div className="relative z-10 mx-auto -mt-8 max-w-5xl px-4">
      <ul className="grid gap-4 md:grid-cols-3">
        <li className="flex items-center gap-4 rounded-2xl border-t-4 border-lilac-500 bg-white p-5 shadow-[0_16px_40px_rgba(13,69,128,0.18)]">
          <NabhSeal size={72} />
          <div>
            <p className="font-display text-3xl font-bold leading-none text-navy-700">NABH</p>
            <p className="mt-1 text-sm font-semibold text-ink/70">{tr("Accredited hospital")}</p>
          </div>
        </li>
        <li className="flex items-center gap-4 rounded-2xl border-t-4 border-lilac-500 bg-white p-5 shadow-[0_16px_40px_rgba(13,69,128,0.18)]">
          <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-lilac-50 text-navy-700"><BedDouble size={34} aria-hidden="true" /></span>
          <div>
            <p className="font-display text-3xl font-bold leading-none text-navy-700">{tr("100 beds")}</p>
            <p className="mt-1 text-sm font-semibold text-ink/70">{tr("Multispecialty hospital")}</p>
          </div>
        </li>
        <li className="flex items-center gap-4 rounded-2xl border-t-4 border-lilac-500 bg-white p-5 shadow-[0_16px_40px_rgba(13,69,128,0.18)]">
          <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-lilac-50 text-navy-700"><Siren size={34} aria-hidden="true" /></span>
          <div>
            <p className="font-display text-3xl font-bold leading-none text-navy-700">{tr("24×7 emergency")}</p>
            <p className="mt-1 text-sm font-semibold text-ink/70">{tr("With ambulance services")}</p>
          </div>
        </li>
      </ul>
    </div>
  );
}
