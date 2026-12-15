"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Send, Sparkles } from "@/components/icons";

const HERO_SLIDES = [
  {
    src: "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=1800&q=80",
    alt: "Nurse providing compassionate home care to a patient",
    caption: "Post-Surgical & Recovery Care at Home",
  },
  {
    src: "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=1800&q=80",
    alt: "Certified healthcare professional checking vitals at home",
    caption: "Vitals Monitoring, Injections & IV Therapy",
  },
  {
    src: "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=1800&q=80",
    alt: "Dedicated elder nursing support in the comfort of home",
    caption: "Gentle Elder & Chronic Care Support",
  },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const prev = () =>
    setIndex((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  const next = () => setIndex((i) => (i + 1) % HERO_SLIDES.length);

  return (
    <section
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex min-h-[78svh] items-center overflow-hidden bg-navy-900 text-white sm:min-h-[82vh]"
    >
      {/* Background Rotating Images */}
      {HERO_SLIDES.map((slide, i) => {
        const active = i === index;
        return (
          <div
            key={slide.src}
            aria-hidden={!active}
            className={`pointer-events-none absolute inset-0 transition-opacity duration-1000 ease-out ${
              active ? "opacity-100" : "opacity-0"
            }`}
          >
            <img
              src={slide.src}
              alt={slide.alt}
              className={`h-full w-full object-cover object-center transition-transform duration-[6000ms] ease-out ${
                active ? "scale-105" : "scale-100"
              }`}
            />
          </div>
        );
      })}

      {/* Balanced Directional Overlay: keeps image bright & visible while keeping left text readable */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-900/85 via-navy-900/45 to-navy-900/15 md:bg-gradient-to-r md:from-navy-900/85 md:via-navy-900/45 md:to-transparent"
      />

      {/* Foreground Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 md:py-10">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-navy-900/60 px-3.5 py-1.5 text-xs font-medium text-lilac-200 backdrop-blur-md sm:px-4 sm:text-sm">
            <Sparkles size={15} aria-hidden="true" />
            <span>{HERO_SLIDES[index].caption}</span>
          </div>

          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.02] tracking-tight text-white [text-shadow:0_2px_14px_rgba(0,0,0,0.45)] sm:text-6xl lg:text-7xl">
            Hospital-grade nursing,{" "}
            <span className="text-lilac-300">right at home.</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-relaxed text-white/95 [text-shadow:0_1px_10px_rgba(0,0,0,0.45)] sm:mt-5 sm:text-lg md:text-xl">
            Skip stressful hospital commutes. Our certified nurses bring skilled post-surgical care,
            injections, wound dressing, and elder support straight to your doorstep.
          </p>

          {/* Responsive CTA Buttons */}
          <div className="mt-7 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-4">
            <a
              href="#request"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-lilac-500 px-7 py-3.5 font-semibold text-navy-900 shadow-lg shadow-black/25 transition hover:-translate-y-0.5 hover:bg-lilac-200 sm:w-auto sm:px-8 sm:py-4"
            >
              Book a home visit
              <Send size={18} aria-hidden="true" />
            </a>
            <a
              href="#services"
              className="inline-flex w-full items-center justify-center rounded-full border border-white/40 bg-navy-900/45 px-7 py-3.5 font-semibold text-white backdrop-blur-md transition hover:bg-white/20 sm:w-auto sm:py-4"
            >
              Explore services
            </a>
          </div>

          {/* Responsive Quick Stats */}
          <div className="mt-9 grid grid-cols-3 gap-3 border-t border-white/25 pt-5 [text-shadow:0_1px_8px_rgba(0,0,0,0.4)] sm:mt-11 sm:max-w-lg sm:gap-6 sm:pt-6">
            <div>
              <p className="font-display text-xl font-bold text-white sm:text-3xl">100%</p>
              <p className="text-[11px] text-white/90 sm:text-sm">Certified Nurses</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-lilac-300 sm:text-3xl">3 Slots</p>
              <p className="text-[11px] text-white/90 sm:text-sm">Morning to Evening</p>
            </div>
            <div>
              <p className="font-display text-xl font-bold text-white sm:text-3xl">Sterile</p>
              <p className="text-[11px] text-white/90 sm:text-sm">Hospital Protocol</p>
            </div>
          </div>
        </div>

        {/* Slide Controls & Indicators */}
        <div className="mt-8 flex items-center justify-between gap-4 sm:mt-10">
          <div className="flex items-center gap-2" role="tablist" aria-label="Hero slides">
            {HERO_SLIDES.map((slide, i) => (
              <button
                key={slide.caption}
                type="button"
                aria-label={`Show slide ${i + 1}: ${slide.caption}`}
                aria-selected={i === index}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === index
                    ? "w-8 bg-lilac-400"
                    : "w-2 bg-white/55 hover:bg-white/85"
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-navy-900/45 text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next slide"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-navy-900/45 text-white backdrop-blur-md transition hover:bg-white/20"
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}