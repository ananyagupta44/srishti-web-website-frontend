"use client";
import Link from "next/link";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Ambulance, Building2, CalendarDays, ChevronDown, CircleHelp, ClipboardList, FileText, FlaskConical, Globe, HeartPulse,
  House, Info, LayoutGrid, Mail, Menu as MenuIcon, Phone, Pill, Plane, Search, ShieldCheck, ShoppingBag, Stethoscope, Target, X, User,
  type LucideIcon,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { getDeptIcon } from "@/components/DeptIcon";
import type { Dept, ServiceItem } from "@/lib/data";

type MenuItem = { label: string; href: string; heading?: boolean; icon?: LucideIcon };
type Menu = { label: string; icon: LucideIcon; items: MenuItem[] };

function buildMenus(depts: Dept[], services: ServiceItem[]): Menu[] {
  const deptLink = (d: Dept): MenuItem => ({ label: d.name, href: `/departments/${d.id}`, icon: getDeptIcon(d.name) });
  const svcLink = (icon: LucideIcon) => (s: ServiceItem): MenuItem => ({ label: s.name, href: `/services/${s.id}`, icon });

  const tests = services.filter(s => s.type === "TEST").slice(0, 4).map(svcLink(FlaskConical));
  const treatments = services.filter(s => s.type === "TREATMENT").slice(0, 4).map(svcLink(HeartPulse));

  return [
    { label: "Departments", icon: Building2, items: [
      { label: "All departments", href: "/departments", icon: LayoutGrid },
      ...depts.slice(0, 8).map(deptLink),
    ]},
    { label: "Services", icon: ClipboardList, items: [
      { label: "All services", href: "/services", icon: LayoutGrid },
      { label: "Home sample collection", href: "/services?collection=home", icon: House },
      { label: "My reports", href: "/dashboard/documents", icon: FileText },
    ]},
    { label: "Find a doctor", icon: Stethoscope, items: [
      { label: "Search doctors", href: "/doctors", icon: Search },
      { label: "By department", href: "/departments", icon: Building2 },
      { label: "Book an appointment", href: "/appointments/new", icon: CalendarDays },
    ]},
        { label: "Tests & treatments", icon: FlaskConical, items: [
      { label: "Health check-up packages", href: "/services?type=PACKAGE", icon: ClipboardList },
      { label: "All tests", href: "/services?type=TEST", icon: FlaskConical },
      { label: "All treatments", href: "/services?type=TREATMENT", icon: HeartPulse },
      ...(tests.length ? [{ label: "Popular tests", href: "", heading: true }, ...tests] : []),
      ...(treatments.length ? [{ label: "Popular treatments", href: "", heading: true }, ...treatments] : []),
    ]},
       { label: "International patients", icon: Globe, items: [
      { label: "Send an enquiry", href: "/international", icon: Mail },
      { label: "Treatment & travel help", href: "/international#help", icon: Plane },
      { label: "FAQs", href: "/faq", icon: CircleHelp },
    ]},
    { label: "About us", icon: Info, items: [
      { label: "About Srishti Hospital", href: "/about", icon: Info },
      { label: "Vision & mission", href: "/about#vision", icon: Target },
      { label: "NABH accreditation", href: "/about#accreditation", icon: ShieldCheck },
      { label: "Facilities", href: "/about#facilities", icon: Building2 },
      { label: "Emergency services", href: "/about#emergency", icon: Ambulance },
    ]},
  ];
}

const LANGS = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
];

function Chevron({ open }: { open?: boolean }) {
  return <ChevronDown size={12} strokeWidth={2.5} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />;
}

function LanguageSelect() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState(LANGS[0]);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(o => !o)} aria-expanded={open} aria-label="Select language"
        className="flex items-center gap-1.5 rounded-full border border-navy-700/25 px-3 py-1.5 text-sm font-medium text-navy-700 hover:border-lilac-600">
        <Globe size={16} strokeWidth={1.8} aria-hidden="true" />
        {lang.code.toUpperCase()}
        <Chevron open={open} />
      </button>
      {open && (
        <ul className="absolute right-0 top-full z-50 mt-2 w-36 overflow-hidden rounded-lg border border-navy-700/15 bg-white shadow-lg">
          {LANGS.map(l => (
            <li key={l.code}>
              <button
                aria-current={l.code === lang.code}
                onClick={() => { setLang(l); document.documentElement.lang = l.code; setOpen(false); }}
                className="block w-full px-4 py-2 text-left text-sm hover:bg-lilac-50 aria-[current=true]:font-semibold aria-[current=true]:text-navy-700">
                {l.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Header({ departments, services }: { departments: Dept[]; services: ServiceItem[] }) {
  const MENUS = useMemo(() => buildMenus(departments, services), [departments, services]);
  const { user, logout, loading } = useAuth();
  const [mounted, setMounted] = useState(false);       // true once running in the browser
  useEffect(() => setMounted(true), []);
  const [compact, setCompact] = useState(false);       // true = menu row hidden
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  // Hide the menu row after scrolling 120px; bring it back only near the top (avoids flicker)
  useEffect(() => {
    const onScroll = () => setCompact(c => (c ? window.scrollY > 20 : window.scrollY > 120));
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => { if (compact) setOpenMenu(null); }, [compact]);

  // Close dropdown on outside click or Escape
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenMenu(null); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", esc); };
  }, []);

  const authButtons = !mounted || loading ? null : user ? (
    <>
     <>
  <Link href={user.role === "ADMIN" || user.role === "RECEPTION" ? "/admin" : "/dashboard/appointments"} className="inline-flex items-center gap-2 rounded-full bg-lilac-200 px-4 py-1.5 text-sm font-medium text-navy-700 transition-colors hover:bg-lilac-500">
  <User size={16} aria-hidden="true" /> {user.role === "ADMIN" || user.role === "RECEPTION" ? "Admin panel" : "My account"}
</Link>
  <button onClick={logout} className="rounded-full border border-navy-700 px-4 py-1.5 text-sm font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Log out</button>
</>
    </>
  ) : (
    <>
      <Link href="/login" className="px-2 py-1.5 text-sm font-semibold text-navy-700">Log in</Link>
      <Link href="/register" className="rounded-full bg-navy-700 px-5 py-1.5 text-sm font-semibold text-white hover:bg-navy-900">Register</Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      {/* TOP ROW: always visible */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
        <Link href="/" aria-label="Srishti Hospital home">
          <Image src="/logo.png" alt="Srishti Hospital" width={150} height={58} style={{ height: "auto" }} priority />
        </Link>

        <div className="flex items-center gap-3">
          <a href="tel:+910000000000" className="flex items-center gap-2 rounded-full bg-red-50 px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-100">
            <Phone size={16} strokeWidth={2} aria-hidden="true" />
            <span className="hidden sm:inline">Emergency</span>
            <span>+91 00000 00000</span>
          </a>
          <div className="hidden md:block"><LanguageSelect /></div>
          <div className="hidden items-center gap-2 md:flex">{authButtons}</div>
          <button onClick={() => setMobileOpen(o => !o)} aria-expanded={mobileOpen} aria-label="Toggle menu"
            className="rounded-lg p-2 text-navy-700 lg:hidden">
            {mobileOpen ? <X size={24} aria-hidden="true" /> : <MenuIcon size={24} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {/* MENU ROW: desktop only, collapses on scroll */}
      <div inert={compact}
        className={`hidden bg-navy-700 transition-[grid-template-rows] duration-300 lg:grid ${compact ? "grid-rows-[0fr]" : "grid-rows-[1fr]"}`}>
        <nav ref={navRef} aria-label="Main" className={`min-h-0 ${compact ? "overflow-hidden" : ""}`}>
          <ul className="mx-auto flex max-w-7xl px-4">
            {MENUS.map((m, i) => (
              <li key={m.label} className="relative" onMouseEnter={() => setOpenMenu(i)} onMouseLeave={() => setOpenMenu(null)}>
                <button onClick={() => setOpenMenu(openMenu === i ? null : i)} aria-expanded={openMenu === i}
                  className={`flex items-center gap-1.5 px-4 py-3 text-[15px] font-medium text-white hover:bg-navy-900 ${openMenu === i ? "bg-navy-900" : ""}`}>
                  <m.icon size={16} strokeWidth={1.8} aria-hidden="true" /> {m.label} <Chevron open={openMenu === i} /> 
                </button>
                {openMenu === i && (
                  <ul className="absolute left-0 top-full z-50 w-64 border-t-4 border-lilac-500 bg-white py-2 shadow-xl">
                    {m.items.map(it => it.heading ? (
                      <li key={it.label} className="px-5 pb-1 pt-3 text-xs font-semibold text-lilac-600">{it.label}</li>
                    ) : (
                      <li key={it.href}>
                        <Link href={it.href} onClick={() => setOpenMenu(null)}
  className="flex items-center gap-3 px-5 py-2.5 text-sm text-ink hover:bg-lilac-50 hover:text-navy-700">
  {it.icon && <it.icon size={16} strokeWidth={1.8} className="shrink-0 text-lilac-600" aria-hidden="true" />}
  {it.label}
</Link>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* MOBILE PANEL */}
      {mobileOpen && (
        <div className="max-h-[75vh] overflow-y-auto border-t border-mist bg-white px-4 pb-4 lg:hidden">
          {MENUS.map(m => (
            <details key={m.label} className="border-b border-mist">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3 font-medium text-navy-700">
                <span className="flex items-center gap-3"><m.icon size={18} strokeWidth={1.8} aria-hidden="true" />{m.label}</span> <Chevron />
              </summary>
              <ul className="pb-2 pl-3">
                {m.items.map(it => it.heading ? (
                  <li key={it.label} className="pb-1 pt-3 text-xs font-semibold text-lilac-600">{it.label}</li>
                ) : (
                  <li key={it.href}><Link href={it.href} onClick={() => setMobileOpen(false)} className="flex items-center gap-3 py-2 text-sm">
  {it.icon && <it.icon size={16} strokeWidth={1.8} className="shrink-0 text-lilac-600" aria-hidden="true" />}
  {it.label}
</Link></li>
                ))}
              </ul>
            </details>
          ))}
          <div className="mt-4 flex flex-wrap items-center gap-3 md:hidden">
            <LanguageSelect />
            {authButtons}
          </div>
        </div>
      )}
    </header>
  );
}