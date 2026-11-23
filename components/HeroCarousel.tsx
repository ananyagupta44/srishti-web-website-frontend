"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const INTERVAL = 10_000; // 10 seconds

interface Slide { title: string; text: string; cta: string; href: string; bg: string; image?: string }

// To use a real photo, put it in /public/banners and set image: "/banners/yours.jpg"
const SLIDES: Slide[] = [
  { title: "Care like a companion.", text: "Book a doctor, schedule a test or order medicines, all with one Srishti account.", cta: "Book an appointment", href: "/appointments/new", bg: "bg-navy-900" },
  { title: "Tests, collected at home.", text: "Choose a hospital visit or home sample collection. Track the status in your account.", cta: "Book a test", href: "/appointments/new?type=TEST", bg: "bg-navy-700" },
  { title: "Travelling for treatment?", text: "Share your country, treatment and dates. Our international team will get in touch.", cta: "Send an enquiry", href: "/international", bg: "bg-navy-600" },
];

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);

  useEffect(() => {
    setReduceMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Restarts whenever the slide changes, so clicking next/prev resets the 10s countdown
  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = setTimeout(() => setI(c => (c + 1) % SLIDES.length), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, reduceMotion]);

  return (
    <section aria-roledescription="carousel" aria-label="Highlights"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      className="relative h-[440px] overflow-hidden text-white md:h-[540px]">
      {SLIDES.map((s, n) => (
        <div key={s.title} aria-hidden={n !== i} inert={n !== i}
          className={`absolute inset-0 transition-opacity duration-700 ${s.bg} ${n === i ? "opacity-100" : "opacity-0"}`}>
          {s.image && (
            <>
              <Image src={s.image} alt="" fill priority={n === 0} className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-r from-navy-900/90 via-navy-900/60 to-transparent" />
            </>
          )}
          <div className="absolute -right-24 -top-24 h-[480px] w-[480px] rounded-full border-[32px] border-white/15" />
          <div className="relative mx-auto flex h-full max-w-7xl flex-col justify-center px-4 pb-24 md:px-20">
            <h2 className="max-w-2xl font-display text-5xl font-bold leading-[0.95] md:text-8xl">{s.title}</h2>
            <p className="mt-5 max-w-lg text-lg text-white/85">{s.text}</p>
            <Link href={s.href} className="mt-7 w-fit rounded-full bg-white px-7 py-3 font-semibold text-navy-900 hover:bg-lilac-200">{s.cta}</Link>
          </div>
        </div>
      ))}

      <button onClick={() => go(i - 1)} aria-label="Previous banner"
        className="absolute left-3 top-[45%] flex h-11 w-11 items-center justify-center rounded-full bg-white/20 hover:bg-white/40">
        <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>
      <button onClick={() => go(i + 1)} aria-label="Next banner"
        className="absolute right-3 top-[45%] flex h-11 w-11 items-center justify-center rounded-full bg-white/20 hover:bg-white/40">
        <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" />
      </button>

      <div className="absolute bottom-24 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, n) => (
          <button key={s.title} onClick={() => setI(n)} aria-label={`Go to banner ${n + 1}`} aria-current={n === i}
            className={`h-2.5 rounded-full transition-all ${n === i ? "w-8 bg-white" : "w-2.5 bg-white/50 hover:bg-white/80"}`} />
        ))}
      </div>
    </section>
  );
}