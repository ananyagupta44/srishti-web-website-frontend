"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useSetSiteLanguage } from "@/components/SiteLanguage";
import { messages } from "./messages";

export type Locale = "en" | "ar" | "fr" | "sw" | "si";
export const languages: Record<Locale, string> = { en: "English", fr: "Français", si: "සිංහල", sw: "Kiswahili", ar: "العربية" };
interface Care {
  locale: Locale;
  country: string;
  choose: (lang: Locale, country?: string) => void;
  tr: (message: string) => string;
}
const Context = createContext<Care | null>(null);

export function useCare() {
  const care = useContext(Context);
  if (!care) throw new Error("International care language provider is missing.");
  return care;
}

export function CareLanguage({ children }: { children: ReactNode }) {
  const setSiteLanguage = useSetSiteLanguage();
  const [locale, setLocale] = useState<Locale>("en");
  const [country, setCountry] = useState("");
  const translate = (lang: Locale) => (key: string) => lang === "en" ? key : messages[key]?.[lang] || key;
  const tr = translate(locale);
  useEffect(() => {
    setSiteLanguage({ locale, tr: translate(locale) });
    return () => setSiteLanguage(null);
  }, [locale, setSiteLanguage]);
  function choose(language: Locale, place = "") {
    setCountry(place);
    setLocale(language);
  }
  return (
    <Context.Provider value={{ locale, country, tr, choose }}>
      <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"} className="international-care wrap-anywhere">
        {children}
      </div>
    </Context.Provider>
  );
}
