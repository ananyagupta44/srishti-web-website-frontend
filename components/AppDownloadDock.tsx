"use client";
import { useEffect, useRef, useState } from "react";
import { Smartphone, X } from "@/components/icons";
import { AppleLogo, PlayLogo } from "./StoreLogos";
import { APP_STORE_URL, PLAY_STORE_URL } from "./appLinks";


const CSS = `
@keyframes dock-nudge{0%,80%,100%{transform:translateX(0)}88%{transform:translateX(-7px)}94%{transform:translateX(0)}97%{transform:translateX(-4px)}}
@keyframes dock-glow{0%,100%{box-shadow:0 0 0 0 rgba(13,69,128,.5),0 10px 30px rgba(13,69,128,.45)}50%{box-shadow:0 0 0 10px rgba(13,69,128,0),0 10px 30px rgba(13,69,128,.45)}}
@media (prefers-reduced-motion:reduce){.dock-tab{animation:none!important}}
@media (max-width:1400px){
  body:has([data-app-panel-visible]) .app-download-dock:not(:focus-within){display:none}
}
`;

// A tab fixed to the right edge of every page. Hover, tap or focus it to open the store buttons.
export default function AppDownloadDock() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const click = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", esc); };
  }, []);

  return (
    <aside ref={ref} aria-label="Download the Srishti Hospital app"
      className={`app-download-dock fixed right-0 top-1/2 z-40 flex -translate-y-1/2 items-center print:hidden ${open ? "" : "pointer-events-none"}`}
      onPointerEnter={event => { if (event.pointerType === "mouse") setOpen(true); }}
      onPointerLeave={event => { if (event.pointerType === "mouse") setOpen(false); }}>
      <style>{CSS}</style>

      <div inert={!open}
        className={`overflow-hidden transition-[max-width,opacity] duration-300 ease-out motion-reduce:transition-none ${open ? "max-w-[min(20rem,82vw)] opacity-100" : "max-w-0 opacity-0"}`}>
        <div className="relative w-[min(18rem,78vw)] overflow-hidden rounded-l-3xl bg-white shadow-[0_16px_48px_rgba(13,69,128,0.4)] ring-1 ring-navy-700/10">
          <div className="bg-gradient-to-r from-navy-900 via-navy-700 to-lilac-600 px-5 pb-4 pt-5 text-white">
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="absolute right-3 top-3 rounded-full p-1 text-white/70 hover:bg-white/15 hover:text-white"><X size={16} aria-hidden="true" /></button>
            <p className="font-display text-2xl font-bold leading-tight">Get the Srishti app</p>
            <p className="mt-0.5 text-sm text-white/80">Free to download</p>
          </div>
          <div className="space-y-3 p-5">
            <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Download on the App Store"
              className="flex items-center gap-3 rounded-xl bg-black px-4 py-2.5 text-white ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:shadow-lg">
              <AppleLogo className="h-8 w-8 shrink-0" />
              <span className="leading-tight"><span className="block text-[11px] text-white/80">Download on the</span><span className="block text-xl font-semibold tracking-tight">App Store</span></span>
            </a>
            <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" aria-label="Get it on Google Play"
              className="flex items-center gap-3 rounded-xl bg-black px-4 py-2.5 text-white ring-1 ring-white/20 transition hover:-translate-y-0.5 hover:shadow-lg">
              <PlayLogo className="h-8 w-8 shrink-0" />
              <span className="leading-tight"><span className="block text-[11px] uppercase text-white/80">Get it on</span><span className="block text-xl font-semibold tracking-tight">Google Play</span></span>
            </a>
          </div>
        </div>
      </div>

      <button type="button" onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label="Get the app"
        style={{ animation: "dock-nudge 6s ease-in-out infinite, dock-glow 2.8s ease-in-out infinite" }}
        className="dock-tab pointer-events-auto flex flex-col items-center gap-2.5 rounded-l-2xl bg-gradient-to-b from-lilac-500 via-lilac-600 to-navy-700 px-2 py-3.5 text-white outline-none sm:px-3 sm:py-5 ring-1 ring-white/30 transition-[filter] hover:brightness-110 focus-visible:ring-4 focus-visible:ring-navy-900">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 ring-1 ring-white/40 sm:h-9 sm:w-9"><Smartphone size={20} aria-hidden="true" /></span>
        <span className="hidden text-base font-bold tracking-wide [writing-mode:vertical-rl] sm:block">Get the app</span>
      </button>
    </aside>
  );
}
