"use client";

import { useEffect, useRef } from "react";
import { Smartphone } from "@/components/icons";
import { useSiteLanguage } from "./SiteLanguage";
import { AppleLogo, PlayLogo } from "./StoreLogos";
import { APP_STORE_URL, PLAY_STORE_URL } from "./appLinks";

const COPY = {
  appointment: "Manage your appointments on your phone.",
  form: "Fill in your details faster.",
  done: "Track your enquiry and view your reports.",
  booking: "Book a home nursing visit in the app.",
  bookDone: "Manage your home nursing visits.",
};

export default function AppBanner({ variant = "form" }: { variant?: keyof typeof COPY }) {
  const { tr } = useSiteLanguage();
  const dark = variant === "appointment";
  const prompt = useRef<HTMLDivElement>(null);

  // Keep the floating download tab clear of the form and its inline links.
  useEffect(() => {
    const element = prompt.current;
    if (!element) return;
    const panel = element.closest("form, [role=status], section") ?? element;
    const observer = new IntersectionObserver(([entry]) => {
      element.toggleAttribute("data-app-panel-visible", entry.isIntersecting);
    });
    observer.observe(panel);
    return () => observer.disconnect();
  }, []);

  const link = `inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border px-2 text-sm font-medium transition-colors focus-visible:outline-offset-2 ${dark
    ? "border-white/30 bg-white/5 text-white hover:border-white/60 hover:bg-white/15"
    : "border-navy-700/20 bg-white text-navy-900 hover:border-navy-700/40 hover:bg-lilac-50"}`;

  return (
    <div ref={prompt} role="group" aria-label={tr("Get the Srishti app")}
      className={`@container mt-7 border-t pt-5 text-start print:hidden ${dark ? "border-white/20 text-white" : "border-navy-700/15 text-navy-900"}`}>
      <div className="flex flex-col gap-4 @min-[35rem]:flex-row @min-[35rem]:items-center @min-[35rem]:justify-between">
        <div className="flex items-center gap-3">
          <span className={`grid size-11 shrink-0 place-items-center rounded-2xl ${dark ? "bg-lilac-200/15 text-lilac-200" : "bg-lilac-50 text-navy-700"}`}>
            <Smartphone size={23} aria-hidden="true" />
          </span>
          <div>
            <p className="font-display text-lg font-medium leading-tight">{tr("Get the Srishti app")}</p>
            <p className={`mt-0.5 text-sm leading-snug ${dark ? "text-white/75" : "text-ink/70"}`}>{tr(COPY[variant])}</p>
          </div>
        </div>
        <div dir="ltr" className="grid w-full max-w-[18rem] shrink-0 grid-cols-2 gap-2 self-center @min-[35rem]:w-[16.5rem]">
          <a href={APP_STORE_URL} target="_blank" rel="noopener noreferrer" className={link}>
            <AppleLogo className="size-5 shrink-0" /> App Store
          </a>
          <a href={PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className={link}>
            <PlayLogo className="size-5 shrink-0" /> Google Play
          </a>
        </div>
      </div>
    </div>
  );
}
