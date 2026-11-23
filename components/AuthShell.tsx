"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, Eye, EyeOff, Lock, Mail, Phone, User } from "lucide-react";

const ic = { size: 18, strokeWidth: 1.8, "aria-hidden": true } as const;
export const Icons = {
  mail: <Mail {...ic} />,
  user: <User {...ic} />,
  phone: <Phone {...ic} />,
  lock: <Lock {...ic} />,
};

const PERKS = [
  "Request appointments with the doctor you need",
  "Track tests, treatments and medicine orders",
  "Download your reports whenever you need them",
];

export default function AuthShell({ mode, title, subtitle, children }: {
  mode: "login" | "register"; title: string; subtitle: string; children: React.ReactNode;
}) {
  const tab = (active: boolean) =>
    `rounded-full py-2 text-center transition ${active ? "bg-navy-700 text-white shadow" : "text-navy-700 hover:bg-lilac-200"}`;

  return (
    <div className="grid min-h-[calc(100vh-110px)] lg:grid-cols-[1fr_1.15fr]">
      <aside className="relative hidden overflow-hidden bg-navy-900 p-16 text-white lg:flex lg:flex-col lg:justify-center">
        <div className="animate-spin-slow absolute -left-44 -top-44 h-[580px] w-[580px] rounded-full border-[44px] border-lilac-500/25 border-t-lilac-500/80" />
        <div className="animate-float absolute -bottom-32 -right-24 h-[380px] w-[380px] rounded-full border-[30px] border-lilac-500/30" />
        <div className="relative">
          <h2 className="animate-rise font-display text-7xl font-bold leading-[0.95]">Your care,<br />in one place.</h2>
          <ul className="mt-10 space-y-4">
            {PERKS.map((p, i) => (
              <li key={p} className="animate-rise flex items-start gap-3 text-white/85" style={{ animationDelay: `${300 + i * 150}ms` }}>
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lilac-500 text-navy-900">
                  <Check size={14} strokeWidth={3} aria-hidden="true" />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <p className="animate-rise mt-12 italic text-lilac-200" style={{ animationDelay: "800ms" }}>care like a companion</p>
        </div>
      </aside>

      <section className="flex items-center justify-center bg-lilac-50 px-4 py-10">
        <div className="animate-rise w-full max-w-md rounded-3xl bg-white p-8 shadow-xl ring-1 ring-navy-700/5">
          <Image src="/logo.png" alt="Srishti Hospital" width={120} height={46} style={{ height: "auto" }} className="mx-auto mb-6" />
          <nav aria-label="Account" className="mb-7 grid grid-cols-2 rounded-full bg-lilac-50 p-1 text-sm font-semibold">
            <Link href="/login" aria-current={mode === "login" ? "page" : undefined} className={tab(mode === "login")}>Log in</Link>
            <Link href="/register" aria-current={mode === "register" ? "page" : undefined} className={tab(mode === "register")}>Register</Link>
          </nav>
          <h1 className="font-display text-4xl font-bold text-navy-700">{title}</h1>
          <p className="mb-7 mt-1 text-ink/70">{subtitle}</p>
          {children}
        </div>
      </section>
    </div>
  );
}

export function Field({ label, error, icon, type, ...p }: {
  label: string; error?: string; icon?: React.ReactNode;
} & React.InputHTMLAttributes<HTMLInputElement>) {
  const [show, setShow] = useState(false);
  const isPw = type === "password";
  return (
    <label className="mb-4 block">
      <span className="mb-1 block text-sm font-semibold text-navy-700">{label}</span>
      <span className="relative block">
        {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-700/50">{icon}</span>}
        <input {...p} type={isPw && show ? "text" : type} aria-invalid={!!error}
          className={`w-full rounded-xl border border-navy-700/20 bg-lilac-50/50 py-3 outline-none transition focus:border-lilac-600 focus:bg-white focus:ring-4 focus:ring-lilac-200 aria-[invalid=true]:border-red-600 ${icon ? "pl-11" : "pl-4"} ${isPw ? "pr-12" : "pr-4"}`} />
        {isPw && (
          <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy-700/60 hover:text-navy-700">
            {show ? <EyeOff size={20} strokeWidth={1.8} aria-hidden="true" /> : <Eye size={20} strokeWidth={1.8} aria-hidden="true" />}
          </button>
        )}
      </span>
      {error && <span role="alert" className="mt-1 block text-sm text-red-700">{error}</span>}
    </label>
  );
}