
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

const INTERVAL = 10_000;

const SLIDES = [
  "/hero/1.jpeg",
  "/hero/2.jpeg",
  "/hero/3.jpeg",
  "/hero/4.jpeg"
];

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);

  const go = (n: number) => {
    setI((n + SLIDES.length) % SLIDES.length);
  };

  useEffect(() => {
    setReduceMotion(
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }, []);

  useEffect(() => {
    if (paused || reduceMotion) return;

    const t = setTimeout(() => {
      setI((c) => (c + 1) % SLIDES.length);
    }, INTERVAL);

    return () => clearTimeout(t);
  }, [i, paused, reduceMotion]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Hospital banners"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative h-[440px] overflow-hidden md:h-[540px]"
    >
      {SLIDES.map((src, n) => (
        <div
          key={src}
          aria-hidden={n !== i}
          inert={n !== i}
          className={`absolute inset-0 transition-opacity duration-700 ${
            n === i ? "opacity-100" : "opacity-0"
          }`}
        >
          <Image
            src={src}
            alt={`Srishti Hospital banner ${n + 1}`}
            fill
            priority={n === 0}
            sizes="100vw"
            className="object-cover"
          />
        </div>
      ))}

      {/* Previous button */}
      <button
        onClick={() => go(i - 1)}
        aria-label="Previous banner"
        className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
      >
        <ChevronLeft size={22} />
      </button>

      {/* Next button */}
      <button
        onClick={() => go(i + 1)}
        aria-label="Next banner"
        className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-black/30 text-white backdrop-blur-sm transition hover:bg-black/50"
      >
        <ChevronRight size={22} />
      </button>

      {/* Slide indicators */}
      <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
        {SLIDES.map((src, n) => (
          <button
            key={src}
            onClick={() => setI(n)}
            aria-label={`Go to banner ${n + 1}`}
            aria-current={n === i}
            className={`h-2.5 rounded-full transition-all ${
              n === i
                ? "w-8 bg-white"
                : "w-2.5 bg-white/60 hover:bg-white"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
