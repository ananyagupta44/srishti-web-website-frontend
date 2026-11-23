import { Phone } from "lucide-react";
import { SITE } from "@/lib/site";

export default function EmergencyBand() {
  return (
    <section aria-label="Emergency" className="relative overflow-hidden bg-rose-950 text-white">
      <div aria-hidden="true" className="absolute -left-24 -top-32 h-80 w-80 rounded-full border border-white/10" />
      <div aria-hidden="true" className="absolute -bottom-40 right-1/4 h-96 w-96 rounded-full border border-white/10" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 lg:grid-cols-[minmax(0,1fr)_auto]">
        <div>
          <p className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-rose-200">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full rounded-full bg-rose-300 opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-rose-300" />
            </span>
            Emergency · open 24×7
          </p>
          <h2 className="mt-5 max-w-3xl font-display text-5xl leading-[1.05] md:text-6xl">In an emergency, we are here <em className="text-rose-200">day and night</em>.</h2>
          <ul className="mt-7 flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/75">
            <li>Rapid triage and assessment</li><li>Emergency diagnostics and stabilisation</li><li>Ambulance support</li>
          </ul>
        </div>
        <a href={`tel:${SITE.emergencyTel}`} className="inline-flex items-center justify-center gap-3 rounded-full border border-white/60 px-9 py-4 text-lg transition-colors hover:bg-white hover:text-rose-950">
          <Phone size={20} strokeWidth={1.5} aria-hidden="true" /> Call the emergency desk
        </a>
      </div>
    </section>
  );
}