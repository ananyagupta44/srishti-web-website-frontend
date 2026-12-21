"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

type Language = { locale: string; tr: (text: string) => string };
const english: Language = { locale: "en", tr: text => text };
const LanguageContext = createContext(english);
const Setter = createContext<(value: Language | null) => void>(() => {});

export function SiteLanguage({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language | null>(null);
  return (
    <Setter.Provider value={setLanguage}>
      <LanguageContext.Provider value={language ?? english}>{children}</LanguageContext.Provider>
    </Setter.Provider>
  );
}
export const useSiteLanguage = () => useContext(LanguageContext);
export const useSetSiteLanguage = () => useContext(Setter);
