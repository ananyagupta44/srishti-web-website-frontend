"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  Ambulance, Building2, CalendarDays, ChevronDown, CircleHelp, ClipboardList, FileText, FlaskConical, Globe, HeartHandshake, HeartPulse,
  House, HomeHeart, Pill, Info, LayoutGrid, Mail, MapPin, Newspaper, PlayCircle, Menu as MenuIcon, Phone, Plane, Search, ShieldCheck, Stethoscope, Target, X, User,
  type IconType,
} from "@/components/icons";
import { useSiteLanguage } from "./SiteLanguage";
import HospitalEmail from "./HospitalEmail";
import { useAuth } from "@/lib/auth";
import { getDeptIcon } from "@/components/DeptIcon";
import NabhSeal from "@/components/NabhSeal";
import type { Dept, ServiceItem } from "@/lib/data";

const EMERGENCY = { label: "Emergency", tel: "+919376266605", display: "+91 93762 66605", icon: Phone };

type MenuItem = { label: string; href: string; heading?: boolean; icon?: IconType };
type Menu = { label: string; icon: IconType; items: MenuItem[]; highlight?: boolean };

// Which top-level menu does the current page belong to? Keyed by the menu's label.
const MENU_MATCH: Record<string, (path: string, hasType: boolean) => boolean> = {
  "Departments": p => p.startsWith("/departments"),
  "Services": (p, hasType) => (p === "/services" && !hasType) || p.startsWith("/services/") || p.startsWith("/home-nursing") || p.startsWith("/insurance") || p.startsWith("/corporate-partners") || p.startsWith("/dashboard/documents"),
  "Find a doctor": p => p.startsWith("/doctors") || p.startsWith("/appointments"),
  "Tests & treatments": (p, hasType) => p === "/services" && hasType,
  "Srishti International Care": p => p.startsWith("/international") || p.startsWith("/faq"),
  "About us": p => ["/about", "/blogs", "/patient-stories", "/employees", "/contact"].some(x => p.startsWith(x)),
};

// Is this dropdown link the page we are on? Links that point to a #section are never marked.
function isCurrent(href: string, pathname: string, search: string) {
  if (!href || href.includes("#")) return false;
  const [path, query = ""] = href.split("?");
  return path === pathname && query === search.replace(/^\?/, "");
}

function buildMenus(depts: Dept[], services: ServiceItem[]): Menu[] {
  const deptLink = (d: Dept): MenuItem => ({ label: d.name, href: `/departments/${d.id}`, icon: getDeptIcon(d.name) });
  const svcLink = (icon: IconType) => (s: ServiceItem): MenuItem => ({ label: s.name, href: `/services/${s.id}`, icon });

  const tests = services.filter(s => s.type === "TEST").slice(0, 4).map(svcLink(FlaskConical));
  const treatments = services.filter(s => s.type === "TREATMENT").slice(0, 4).map(svcLink(HeartPulse));

  return [
    { label: "Departments", icon: Building2, items: [
      { label: "All departments", href: "/departments", icon: LayoutGrid },
      ...depts.slice(0, 8).map(deptLink),
    ]},
    { label: "Services", icon: ClipboardList, items: [
      { label: "All services", href: "/services", icon: LayoutGrid },
      { label: "Sample collection at home", href: "/services?collection=home", icon: House },
      { label: "Nursing at home", href: "/home-nursing", icon: HomeHeart },
      { label: "Pharmacy on door", href: "/contact#pharmacy", icon: Pill },
      { label: "Insurance partners", href: "/insurance", icon: ShieldCheck },
      { label: "Corporate partners", href: "/corporate-partners", icon: HeartHandshake },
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
    { label: "Srishti International Care", icon: Globe, highlight: true, items: [
      { label: "International overview", href: "/international", icon: Globe },
      { label: "Why choose Srishti", href: "/international#why", icon: ShieldCheck },
      { label: "International services", href: "/international#services", icon: ClipboardList },
      { label: "Featured departments", href: "/international#departments", icon: Building2 },
      { label: "Patient stories", href: "/international#stories", icon: PlayCircle },
      { label: "Your treatment journey", href: "/international#journey", icon: Plane },
      { label: "Explore Jaipur", href: "/international#jaipur", icon: Building2 },
      { label: "Airport distances & times", href: "/international#airports", icon: Plane },
      { label: "Send an enquiry", href: "/international#enquiry", icon: Mail },
      { label: "Contact & directions", href: "/international#help", icon: MapPin },
      { label: "FAQs", href: "/faq", icon: CircleHelp },
    ]},
    { label: "About us", icon: Info, items: [
      { label: "About Srishti Hospital", href: "/about", icon: Info },
      { label: "Employee Corner", href: "/employees", icon: User },
      { label: "Contact us", href: "/contact", icon: Phone },
      { label: "Vision & mission", href: "/about#vision", icon: Target },
      { label: "NABH accreditation", href: "/about#accreditation", icon: ShieldCheck },
      { label: "Facilities", href: "/about#facilities", icon: Building2 },
      { label: "Emergency services", href: "/about#emergency", icon: Ambulance },
      { label: "Patient stories", href: "/patient-stories", icon: PlayCircle },
      { label: "Health blog", href: "/blogs", icon: Newspaper },
    ]},
  ];
}

function Chevron({ open }: { open?: boolean }) {
  return <ChevronDown size={12} strokeWidth={2.5} aria-hidden="true" className={`transition-transform ${open ? "rotate-180" : ""}`} />;
}

const subscribeToHydration = () => () => {};

function subscribeToLocation(notify: () => void) {
  window.addEventListener("popstate", notify);
  return () => window.removeEventListener("popstate", notify);
}

type HeaderProps = { departments: Dept[]; services: ServiceItem[] };

export default function Header(props: HeaderProps) {
  const pathname = (usePathname() || "/").replace(/(.)\/$/, "$1");
  if (pathname === "/international") return null;
  return <SiteHeader {...props} pathname={pathname} />;
}

function SiteHeader({ departments, services, pathname }: HeaderProps & { pathname: string }) {
  const { tr, locale } = useSiteLanguage();
  const MENUS = useMemo(() => buildMenus(departments, services), [departments, services]);
  const { user, logout, loading } = useAuth();
  const [compact, setCompact] = useState(false);       // true = menu row hidden
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);

  const search = useSyncExternalStore(subscribeToLocation, () => window.location.search, () => "");
  const hasType = new URLSearchParams(search).has("type");
  const activeIdx = MENUS.findIndex(m => MENU_MATCH[m.label]?.(pathname, hasType));

  // Hide the menu row after scrolling 120px; bring it back only near the top (avoids flicker)
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setCompact(c => y > (c ? 20 : 120));
      if (y > 120) setOpenMenu(null);
    };
    const frame = requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);


  // Close dropdown on outside click or Escape
  useEffect(() => {
    const click = (e: MouseEvent) => { if (!navRef.current?.contains(e.target as Node)) setOpenMenu(null); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpenMenu(null); };
    document.addEventListener("mousedown", click);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("mousedown", click); document.removeEventListener("keydown", esc); };
  }, []);

  const accountHref = user?.role === "ADMIN" || user?.role === "RECEPTION" ? "/admin" : "/dashboard/appointments";
  const accountLabel = user?.role === "ADMIN" || user?.role === "RECEPTION" ? "Admin panel" : "My account";
  const profilePic = (user as { avatarUrl?: string | null; image?: string | null } | null)?.avatarUrl
    || (user as { image?: string | null } | null)?.image;

  // This streamed header can hydrate after AuthProvider has already resolved.
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const authButtons = !hydrated || loading ? null : user ? (
    <>
      <Link
        href={accountHref}
        aria-label={accountLabel}
        title={accountLabel}
        className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-lilac-200 text-navy-700 ring-2 ring-lilac-200 transition hover:bg-lilac-500 hover:ring-lilac-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-lilac-200"
      >
        {profilePic ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={profilePic}
            alt={accountLabel}
            className="h-full w-full object-cover"
          />
        ) : (
          <User size={18} strokeWidth={2} aria-hidden="true" />
        )}
      </Link>
      <button onClick={logout} className="rounded-full border border-navy-700 px-4 py-1.5 text-sm font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">{tr("Log out")}</button>
    </>
  ) : (
    <>
      <Link href="/login" className="px-2 py-1.5 text-sm font-semibold text-navy-700">{tr("Log in")}</Link>
      <Link href="/register" className="rounded-full bg-navy-700 px-5 py-1.5 text-sm font-semibold text-white hover:bg-navy-900">{tr("Register")}</Link>
    </>
  );

  return (
    <header lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="sticky top-0 z-50 bg-white shadow-sm">
      {/* TOP ROW: always visible */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2">
        <div className="flex items-center gap-3 sm:gap-4">
          <Link href="/" aria-label="Srishti Hospital home">
            <Image src="/logo.png" alt="Srishti Hospital" width={150} height={58} style={{ height: "auto" }} priority />
          </Link>
          <Link href="/about#accreditation" title="NABH accredited hospital" aria-label="NABH accredited hospital"
            className="flex items-center gap-2 rounded-full bg-gradient-to-r from-lilac-50 to-white p-1 ring-1 ring-lilac-200 transition hover:ring-lilac-500 xl:pr-4">
            <NabhSeal size={48} />
            <span className="hidden text-xs font-bold leading-tight text-navy-700 xl:block">NABH<br />{tr("Accredited")}</span>
          </Link>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div className="me-3 hidden lg:flex">
            <HospitalEmail className="text-sm font-medium text-navy-700" />
          </div>
          <a
            href={`tel:${EMERGENCY.tel}`}
            aria-label={`${EMERGENCY.label}: call ${EMERGENCY.display}`}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-red-600 px-3 text-white shadow-[0_4px_12px_rgba(220,38,38,0.4)] outline-none transition hover:bg-red-700 focus-visible:ring-4 focus-visible:ring-red-200 sm:px-4"
          >
            <EMERGENCY.icon size={17} strokeWidth={2.2} aria-hidden="true" className="shrink-0" />
            <span className="hidden whitespace-nowrap text-sm font-semibold tracking-wide sm:inline">
              <bdi>{EMERGENCY.display}</bdi>
            </span>
          </a>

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
                  aria-current={i === activeIdx ? "page" : undefined}
                  className={`flex items-center gap-1.5 border-b-4 px-4 py-3 text-[15px] font-medium transition-colors ${m.highlight
                    ? `bg-lilac-500 font-semibold text-navy-900 hover:bg-lilac-200 ${openMenu === i || i === activeIdx ? "bg-lilac-200" : ""} ${i === activeIdx ? "border-white" : "border-transparent"}`
                    : `text-white hover:bg-navy-900 ${openMenu === i || i === activeIdx ? "bg-navy-900" : ""} ${i === activeIdx ? "border-lilac-500" : "border-transparent"}`}`}>
                  <m.icon size={16} strokeWidth={1.8} aria-hidden="true" /> {tr(m.label)} <Chevron open={openMenu === i} />
                </button>
                {openMenu === i && (
                  <ul className="absolute left-0 top-full z-50 w-64 border-t-4 border-lilac-500 bg-white py-2 shadow-xl">
                    {m.items.map(it => it.heading ? (
                      <li key={it.label} className="px-5 pb-1 pt-3 text-xs font-semibold text-lilac-600">{tr(it.label)}</li>
                    ) : (
                      <li key={it.href}>
                        <Link href={it.href} onClick={() => setOpenMenu(null)} aria-current={isCurrent(it.href, pathname, search) ? "page" : undefined}
                          className={`flex items-center gap-3 border-l-4 py-2.5 pl-4 pr-5 text-sm hover:bg-lilac-50 hover:text-navy-700 ${isCurrent(it.href, pathname, search) ? "border-lilac-500 bg-lilac-50 font-semibold text-navy-700" : "border-transparent text-ink"}`}>
                          {it.icon && <it.icon size={16} strokeWidth={1.8} className="shrink-0 text-lilac-600" aria-hidden="true" />}
                          {tr(it.label)}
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
          {MENUS.map((m, i) => (
            <details key={m.label} open={i === activeIdx} className="border-b border-mist">
              <summary className={`flex cursor-pointer list-none items-center justify-between py-3 font-medium ${i === activeIdx ? "-ml-3 border-l-4 border-lilac-500 pl-2 font-bold" : ""} ${m.highlight ? "font-semibold text-lilac-600" : "text-navy-700"}`}>
                <span className="flex items-center gap-3"><m.icon size={18} strokeWidth={1.8} aria-hidden="true" />{tr(m.label)}</span> <Chevron />
              </summary>
              <ul className="pb-2 pl-3">
                {m.items.map(it => it.heading ? (
                  <li key={it.label} className="pb-1 pt-3 text-xs font-semibold text-lilac-600">{tr(it.label)}</li>
                ) : (
                  <li key={it.href}><Link href={it.href} onClick={() => setMobileOpen(false)} aria-current={isCurrent(it.href, pathname, search) ? "page" : undefined} className={`flex items-center gap-3 py-2 text-sm ${isCurrent(it.href, pathname, search) ? "font-bold text-navy-700" : ""}`}>
                    {it.icon && <it.icon size={16} strokeWidth={1.8} className="shrink-0 text-lilac-600" aria-hidden="true" />}
                    {tr(it.label)}
                  </Link></li>
                ))}
              </ul>
            </details>
          ))}
          <HospitalEmail className="mt-4 text-sm font-medium text-navy-700" />
          <div className="mt-4 flex flex-wrap items-center gap-3 md:hidden">
            {authButtons}
          </div>
        </div>
      )}
    </header>
  );
}
