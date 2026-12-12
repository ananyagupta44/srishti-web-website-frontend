"use client";
import { useEffect, useState } from "react";

const WORDS = [
  { text: "Welcome", lang: "en" }, { text: "स्वागत है", lang: "hi" }, { text: "مرحباً", lang: "ar", dir: "rtl" },
  { text: "স্বাগতম", lang: "bn" }, { text: "Karibu", lang: "sw" }, { text: "स्वागत छ", lang: "ne" }, { text: "Bienvenue", lang: "fr" },
  { text: "Добро пожаловать", lang: "ru" }, { text: "እንኳን ደህና መጡ", lang: "am" }, { text: "Xush kelibsiz", lang: "uz" },
  { text: "සාදරයෙන් පිළිගනිමු", lang: "si" }, { text: "Bienvenidos", lang: "es" },
] as const;

export default function Welcome() {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI(n => (n + 1) % WORDS.length), 2600);
    return () => clearInterval(t);
  }, []);
  const w = WORDS[i];
  return (
    <div className="min-h-[1.15em] font-display text-5xl font-bold leading-none text-lilac-500 md:text-8xl">
      <span className="sr-only">Welcome</span>
      <span key={w.text} lang={w.lang} dir={"dir" in w ? w.dir : "ltr"} aria-hidden="true" className="animate-rise block">{w.text}</span>
    </div>
  );
}
