"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Building2, CalendarClock, CalendarDays, CircleHelp, FileText, FlaskConical, LayoutDashboard, LogOut, MessageSquare, Package, Stethoscope, Users, Bell, BookOpen, ClipboardList, HeartHandshake, HousePlus, ContactRound, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";

const NAV: { group: string; items: { href: string; label: string; icon: LucideIcon; adminOnly?: boolean }[] }[] = [
  { group: "Overview", items: [{ href: "/admin", label: "Overview", icon: LayoutDashboard }] },
  { group: "People", items: [
    { href: "/admin/users", label: "Staff & users", icon: Users, adminOnly: true },
    { href: "/admin/employees", label: "Employees", icon: ContactRound, adminOnly: true },
    { href: "/admin/doctors", label: "Doctors", icon: Stethoscope },
  ] },
  { group: "Hospital", items: [
    { href: "/admin/departments", label: "Departments", icon: Building2 },
    { href: "/admin/services", label: "Services", icon: FlaskConical },
    { href: "/admin/packages", label: "Packages", icon: Package },
    { href: "/admin/home-nursing", label: "Home nursing", icon: HousePlus },
    { href: "/admin/schedules", label: "Schedules", icon: CalendarClock },
  ] },
  { group: "Patients", items: [
    { href: "/admin/appointments", label: "Appointments", icon: CalendarDays },
    { href: "/admin/enquiries", label: "Enquiries", icon: MessageSquare },
    { href: "/admin/visit-notes", label: "Visit notes", icon: ClipboardList, adminOnly: true },
    { href: "/admin/documents", label: "Reports", icon: FileText },
  ] },
  { group: "Website", items: [
    { href: "/admin/faqs", label: "FAQs", icon: CircleHelp, adminOnly: true },
    { href: "/admin/blogs", label: "Blogs", icon: BookOpen, adminOnly: true },
    { href: "/admin/patient-stories", label: "Patient stories", icon: HeartHandshake, adminOnly: true },
  ] },
  { group: "Account", items: [
    { href: "/admin/my-profile", label: "My staff profile", icon: ContactRound },
    { href: "/admin/notifications", label: "Notifications", icon: Bell }] },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const leaving = useRef(false);
  const allowed = !!user && (user.role === "ADMIN" || user.role === "RECEPTION");

  // A convenience only. The backend checks the role on every request.
  useEffect(() => {
    if (!loading && !user && !leaving.current) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return <div role="status" aria-label="Loading" className="mx-auto max-w-7xl px-4 py-10"><div className="h-72 animate-pulse rounded-3xl bg-lilac-50" /></div>;
  }
  const adminOnly = NAV.some(group => group.items.some(item => item.adminOnly && (pathname === item.href || pathname.startsWith(item.href + "/"))));
  if (!allowed || (adminOnly && user.role !== "ADMIN")) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <h1 className="font-display text-4xl text-navy-700">This area is for hospital staff</h1>
        <p className="mt-3 text-ink/70">Your account does not have admin access.</p>
        <Link href="/" className="mt-6 inline-block rounded-full bg-navy-700 px-7 py-3 text-white hover:bg-navy-900">Back to home</Link>
      </div>
    );
  }

  async function signOut() { leaving.current = true; await logout(); router.push("/"); }

  return (
    <div className="min-h-[calc(100svh-7.5rem)] bg-lilac-50">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="min-w-0">
          <div className="rounded-3xl bg-navy-900 p-5 text-white lg:sticky lg:top-36 lg:max-h-[calc(100dvh-10rem)] lg:overflow-y-auto">
            <p className="font-display text-2xl">{user.role === "ADMIN" ? "Administrator" : "Reception"}</p>
            <p className="truncate text-sm text-lilac-200">{user.name}</p>
            <nav aria-label="Admin" className="mt-5 flex gap-1 overflow-x-auto lg:block lg:overflow-visible">
              {NAV.map(g => {
                const items = g.items.filter(i => !i.adminOnly || user.role === "ADMIN");
                if (!items.length) return null;
                return (
                  <div key={g.group} className="flex gap-1 lg:mb-4 lg:block">
                    <p className="hidden px-3 pb-1 text-[11px] uppercase tracking-[0.2em] text-lilac-200/70 lg:block">{g.group}</p>
                    {items.map(i => {
                      const active = i.href === "/admin" ? pathname === "/admin" : pathname.startsWith(i.href);
                      return (
                        <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
                          className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm transition-colors ${active ? "bg-white/15 text-white" : "text-white/75 hover:bg-white/10 hover:text-white"}`}>
                          <i.icon size={17} strokeWidth={1.5} aria-hidden="true" /> {i.label}
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
              <div className="flex gap-1 border-white/15 lg:block lg:border-t lg:pt-4">
                <Link href="/" className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white">View website</Link>
                <button onClick={signOut} className="flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm text-white/75 hover:bg-white/10 hover:text-white"><LogOut size={17} strokeWidth={1.5} aria-hidden="true" /> Log out</button>
              </div>
            </nav>
          </div>
        </aside>
        <div className="min-w-0">{children}</div>
      </div>
    </div>
  );
}