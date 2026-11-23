"use client";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CalendarDays, FileText, LogOut, ShoppingBag, User, type LucideIcon } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { MOCK_AUTH } from "@/lib/api";

const NAV: { href: string; label: string; icon: LucideIcon; soon?: boolean }[] = [
  { href: "/dashboard/appointments", label: "Appointments", icon: CalendarDays },
  { href: "/dashboard/documents", label: "Reports", icon: FileText },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export default function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const leaving = useRef(false);

  // Sends visitors who are not logged in to the login page, and brings them back afterwards.
  // This is a convenience only. The backend must still check permissions on every request.
  useEffect(() => {
    if (!loading && !user && !leaving.current) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [loading, user, pathname, router]);

  if (loading || !user) {
    return (
      <div role="status" aria-label="Loading your account" className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <div className="h-72 animate-pulse rounded-3xl bg-lilac-50" />
        <div className="space-y-4">{Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-lilac-50" />)}</div>
      </div>
    );
  }

  const initials = user.name.split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();

  async function signOut() {
    leaving.current = true;
    await logout();
    router.push("/");
  }

  return (
    <div className="min-h-[calc(100svh-7.5rem)] bg-lilac-50">
      {MOCK_AUTH && (
        <p role="status" className="bg-amber-200 px-4 py-2 text-center text-sm font-semibold text-amber-950">
          Preview mode: sample data, nothing is saved. Turn off NEXT_PUBLIC_MOCK_AUTH before launch.
        </p>
      )}
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 lg:grid-cols-[260px_minmax(0,1fr)]">
        <aside>
          <div className="rounded-3xl bg-white p-5 ring-1 ring-navy-700/10 lg:sticky lg:top-36">
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-navy-700 font-display text-xl font-bold text-white">{initials}</span>
              <div className="min-w-0">
                <p className="truncate font-display text-2xl font-bold leading-tight text-navy-700">{user.name}</p>
                <p className="truncate text-sm text-ink/60">{user.email}</p>
              </div>
            </div>

            <nav aria-label="Account" className="mt-5 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
              {NAV.map(n => {
                const base = "flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold";
                if (n.soon) {
                  return (
                    <span key={n.href} aria-disabled="true" className={`${base} cursor-default text-ink/45`}>
                      <n.icon size={18} aria-hidden="true" /> {n.label}
                      <span className="ml-auto rounded-full bg-lilac-50 px-2 py-0.5 text-[10px] uppercase tracking-wider text-navy-700">Soon</span>
                    </span>
                  );
                }
                const active = pathname.startsWith(n.href);
                return (
                  <Link key={n.href} href={n.href} aria-current={active ? "page" : undefined}
                    className={`${base} transition-colors ${active ? "bg-navy-700 text-white" : "text-navy-700 hover:bg-lilac-50"}`}>
                    <n.icon size={18} aria-hidden="true" /> {n.label}
                  </Link>
                );
              })}
              <button onClick={signOut} className="flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-semibold text-ink/70 transition-colors hover:bg-lilac-50 hover:text-navy-700 lg:mt-3 lg:border-t lg:border-navy-700/10 lg:pt-4">
                <LogOut size={18} aria-hidden="true" /> Log out
              </button>
            </nav>
          </div>
        </aside>

        <div className="min-w-0">
          {user.role !== "PATIENT" ? (
            <div className="rounded-3xl bg-white p-10 ring-1 ring-navy-700/10">
              <h1 className="font-display text-4xl font-bold text-navy-700">This area is for patients</h1>
              <p className="mt-2 text-ink/70">You are logged in as {user.role.toLowerCase()}. Staff screens are not built yet.</p>
              <Link href="/" className="mt-5 inline-block rounded-full bg-navy-700 px-6 py-2.5 font-semibold text-white hover:bg-navy-900">Back to home</Link>
            </div>
          ) : children}
        </div>
      </div>
    </div>
  );
}