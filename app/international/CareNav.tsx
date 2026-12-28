"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe2, Menu, X } from "lucide-react";
import { languages, useCare, type Locale } from "./language";

const links = [
  ["why", "Why choose Srishti"], ["departments", "Departments"], ["services", "Services"],
  ["journey", "Your treatment journey"], ["stories", "Patient stories"],
];
const travel = [["jaipur", "Explore Jaipur"], ["airports", "Airport distances & times"], ["help", "Contact & directions"]];

export default function CareNav() {
  const { locale, tr, choose } = useCare();
  const [open, setOpen] = useState(false);
  const nav = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: Event) => {
      if (!nav.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("focusin", closeOutside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("focusin", closeOutside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  const item = ([id, label]: string[]) => (
    <a key={id} href={"#" + id} onClick={() => setOpen(false)}
      className="block rounded-lg px-2 py-2 hover:bg-cyan-50 hover:text-[#007c92]">{tr(label)}</a>
  );
  const english = locale === "en";
  return (
    <header className="sticky top-0 z-40 h-0">
      <div className="mx-auto w-[93%] max-w-[1480px] pt-3 md:pt-6">
        <nav ref={nav} aria-label={tr("Srishti International Care")}
          className="relative flex items-center justify-between gap-2 rounded-2xl bg-white/95 px-3 py-3 text-sm font-medium text-navy-900 shadow-lg shadow-navy-900/10 backdrop-blur-xl md:rounded-3xl md:px-6 md:py-4">
          <Link href="/" className="flex shrink-0 items-center gap-3">
            <Image src="/logo.png" width={120} height={46} loading="eager" alt="Srishti Hospital" className="h-auto w-24 sm:w-[120px]" />
            <span className="hidden max-w-36 border-s border-navy-900/20 ps-3 text-xs font-bold tracking-wide text-[#00788a] uppercase sm:block">{tr("International patient services")}</span>
          </Link>
          <div className={english ? "ms-auto hidden items-center xl:flex" : "ms-auto hidden items-center 2xl:flex"}>
            {links.map(item)}
          </div>
          <div className="flex items-center gap-2">
            <a href="#enquiry" onClick={() => setOpen(false)} className="hidden rounded-lg bg-[#ffc345] px-5 py-3 text-center font-semibold hover:bg-[#ffcf68] sm:block">{tr("Contact us")}</a>
            <label className="flex items-center gap-1 rounded-lg border border-navy-900/20 px-2">
              <Globe2 size={16} aria-hidden className="hidden md:block" />
              <select aria-label={tr("Language")} className="max-w-[5.5rem] cursor-pointer bg-transparent py-2.5" value={locale}
                onChange={e => { choose(e.target.value as Locale); setOpen(false); }}>
                {Object.entries(languages).map(([code, name]) => <option key={code} lang={code} value={code}>{name}</option>)}
              </select>
            </label>
            <button type="button" ref={toggle} aria-controls="care-menu" aria-expanded={open} aria-label={tr("Plan your visit")}
              className="flex items-center gap-1 rounded-lg p-2 hover:bg-cyan-50 min-[1390px]:-order-1" onClick={() => setOpen(!open)}>
              {open ? <X size={21} /> : <Menu size={21} className="min-[1390px]:hidden" />}
              <span className="hidden min-[1390px]:inline">{tr("Plan your visit")}</span>
              {!open && <ChevronDown className="hidden min-[1390px]:block" size={15} />}
            </button>
          </div>
          <div id="care-menu" hidden={!open} className="absolute end-0 top-full mt-2 max-h-[72dvh] w-80 max-w-full overflow-y-auto rounded-2xl bg-white p-4 shadow-xl ring-1 ring-navy-900/10">
            <div className={english ? "xl:hidden" : "2xl:hidden"}>{links.map(item)}</div>
            {travel.map(item)}
            <a href="#enquiry" className="mt-2 block rounded-lg bg-[#ffc345] p-3 text-center sm:hidden" onClick={() => setOpen(false)}>{tr("Contact us")}</a>
          </div>
        </nav>
      </div>
    </header>
  );
}
