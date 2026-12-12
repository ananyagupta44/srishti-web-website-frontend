"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "@/components/icons";

type Slide = {
  src: string;
  alt: string;
  label: string;
  title: string;
  description: string;
};

const SLIDES: Slide[] = [
  {
    src: "/about/reception.jpg",
    alt: "Srishti Hospital reception",
    label: "Reception",
    title: "WELCOME TO SRISHTI HOSPITAL",
    description: "A welcoming environment designed around comfort, care and your well-being.",
  },
  {
    src: "/about/emergency.jpg",
    alt: "Srishti Hospital emergency department",
    label: "EMERGENCY CARE",
    title: "CARE WHEN IT MATTERS MOST",
    description: "Round-the-clock emergency services with dedicated medical support.",
  },
  {
    src: "/about/ot.jpg",
    alt: "Srishti Hospital operation theatre",
    label: "ADVANCED SURGERY",
    title: "ADVANCED SURGICAL FACILITIES",
    description: "Modern infrastructure supporting safe and precise surgical care.",
  },
  {
    src: "/about/general-ward.jpg",
    alt: "Srishti Hospital general ward",
    label: "PATIENT ROOMS",
    title: "COMFORT THROUGH RECOVERY",
    description: "Thoughtfully designed spaces with attentive medical and nursing care.",
  },
  {
    src: "/about/suite-room.jpg",
    alt: "Srishti Hospital suite room",
    label: "SUITE ROOMS",
    title: "COMFORT AND PRIVACY",
    description: "A peaceful environment for patients and their families.",
  },
  {
    src: "/about/super-deluxe.jpg",
    alt: "Srishti Hospital super deluxe room",
    label: "SUPER DELUXE",
    title: "A MORE COMFORTABLE STAY",
    description: "Well-appointed rooms with thoughtful amenities and attentive care.",
  },
  {
    src: "/about/x-ray.jpg",
    alt: "Srishti Hospital imaging facilities",
    label: "DIAGNOSTICS",
    title: "TECHNOLOGY THAT SUPPORTS CARE",
    description: "Diagnostic facilities supporting informed clinical decisions.",
  },
];

export default function HospitalAtAGlance({
  departmentCount,
  doctorCount,
}: {
  departmentCount: number;
  doctorCount: number;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState(0); // the slide that is fading out behind the new one
  const [paused, setPaused] = useState(false);
  const total = SLIDES.length;

  const active = SLIDES[activeIndex];
  const previous = SLIDES[(activeIndex - 1 + total) % total];
  const next = SLIDES[(activeIndex + 1) % total];
  const behind = SLIDES[prevIndex];

  const go = (index: number) => {
    setPrevIndex(activeIndex);
    setActiveIndex((index + total) % total);
  };
  const goPrevious = () => go(activeIndex - 1);
  const goNext = () => go(activeIndex + 1);

  // Moves on every 6 seconds. The timer restarts after a manual click, stops while the
  // section is hovered or focused, and does not run for visitors who prefer reduced motion.
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => go(activeIndex + 1), 6000);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, paused]);

  return (
    <section
      aria-labelledby="glance-title"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden bg-white py-16 text-white md:pb-10 md:pt-40"
    >
      {/* Blurred photo background. The new slide fades in over the one before it. */}
      {/* Blurred hospital photo background */}
<div
  className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
  aria-hidden="true"
>
  {/* Previous image */}
  <img
    key={`behind-${prevIndex}`}
    src={behind.src}
    alt=""
    className="absolute inset-0 h-full w-full scale-110 object-cover"
    style={{
      filter: "blur(20px) saturate(1.2)",
      opacity: 0.65,
    }}
  />

  {/* Current image fades over the previous one */}
  <img
    key={`front-${activeIndex}`}
    src={active.src}
    alt=""
    className="glance-fade absolute inset-0 h-full w-full scale-110 object-cover"
    style={{
      filter: "blur(2px) saturate(1.2)",
      opacity: 0.65,
    }}
  />

  {/* Dark centre with soft white transitions at both ends */}
  <div
    className="absolute inset-0"
    style={{
      background: `
  linear-gradient(
    to bottom,
    rgba(255,255,255,1) 0%,
    rgba(255,255,255,0.95) 10%,
    rgba(255,255,255,0.75) 20%,
    rgba(15,42,75,0.45) 38%,
    rgba(15,42,75,0.50) 65%,
    rgba(255,255,255,0.75) 82%,
    rgba(255,255,255,0.95) 93%,
    rgba(255,255,255,1) 100%
  )
`,
    }}
  />
</div>

      <div className="relative z-10 mx-auto w-full max-w-none">
        {/* Heading */}
        <div className="mb-12 grid items-center gap-8 px-6 md:mb-16 md:grid-cols-2 md:px-12 lg:px-20">
          <div className="flex items-start gap-6">
            <span className="mt-7 hidden h-px w-16 shrink-0 bg-lilac-600 md:block" />
            <h2
              id="glance-title"
              className="font-display text-xl font-normal leading-[1.15] tracking-tight text-navy-700 md:text-6xl"
            >
              Hospital at a glance
            </h2>
          </div>

          <div className="max-w-xl md:ml-auto">
            <p className="text-base leading-relaxed text-navy-700 md:text-lg">
              Discover the spaces, people and facilities that make Srishti Hospital a place for
              trusted, compassionate healthcare.
            </p>
            <p className="mt-5 text-s uppercase tracking-[0.2em] text-lilac-600 font-bold">
              {departmentCount} Departments
              <span className="mx-3 text-lilac-600">|</span>
              {doctorCount} Doctors
              <span className="mx-3 text-lilac-600">|</span>
              100 Beds
            </p>
          </div>
        </div>

        {/* Three-panel carousel */}
        <div className="grid grid-cols-1 items-center gap-5 md:grid-cols-[1fr_2.1fr_1fr] md:gap-6 lg:gap-8">
          {/* Previous panel */}
          <button
            type="button"
            onClick={goPrevious}
            aria-label="Previous image"
            className="group relative hidden h-[360px] overflow-hidden border border-white/100 bg-navy-900/30 text-left md:block"
          >
            <img
  src={previous.src}
  alt={previous.alt}
  className="absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105"
  style={{ filter: "blur(3px)", transform: "scale(1.08)" }}
/>
            <div className="absolute inset-0 bg-navy-900/25 transition-colors group-hover:bg-navy-900/35" />
            <span className="absolute left-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/10 text-white backdrop-blur-sm transition group-hover:bg-white group-hover:text-navy-700">
              <ArrowLeft size={22} />
            </span>
            <span className="absolute inset-x-5 top-1/2 -translate-y-1/2 text-center font-display text-lg uppercase text-white">
              {previous.label}
            </span>
          </button>

          {/* Centre panel */}
          <div className="flex min-w-0 flex-col bg-white shadow-2xl shadow-black/40">
            <div className="relative h-[280px] overflow-hidden sm:h-[400px] md:h-[420px]">
              <img
                key={active.src}
                src={active.src}
                alt={active.alt}
                className="glance-fade h-full w-full object-cover"
              />
            </div>

            <div className="flex min-h-[175px] flex-col items-center justify-center px-6 py-7 text-center md:px-12">
              <p className="font-display text-lg uppercase text-navy-700 md:text-xl">{active.title}</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink/75 md:text-base">
                {active.description}
              </p>

              <div className="mt-6 flex items-center gap-2">
                {SLIDES.map((slide, index) => (
                  <button
                    key={slide.src}
                    type="button"
                    onClick={() => go(index)}
                    aria-label={`Show ${slide.label}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={`h-[3px] rounded-full transition-all duration-500 ${
                      index === activeIndex ? "w-9 bg-lilac-600" : "w-4 bg-navy-700/20 hover:bg-navy-700/50"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>

          {/* Next panel */}
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="group relative hidden h-[360px] overflow-hidden border border-white/100 bg-navy-900/30 text-left md:block"
          >
            <img
  src={next.src}
  alt={next.alt}
  className="absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-105"
  style={{ filter: "blur(3px)", transform: "scale(1.08)" }}
/>
            <div className="absolute inset-0 bg-navy-900/25 transition-colors group-hover:bg-navy-900/35" />
            <span className="absolute right-6 top-1/2 flex h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-white/70 bg-white/10 text-white backdrop-blur-sm transition group-hover:bg-white group-hover:text-navy-700">
              <ArrowRight size={22} />
            </span>
            <span className="absolute inset-x-5 top-1/2 -translate-y-1/2 text-center font-display text-lg uppercase text-white">
              {next.label}
            </span>
          </button>
        </div>

        {/* Mobile navigation */}
        <div className="mt-6 flex justify-center gap-4 md:hidden">
          <button
            type="button"
            onClick={goPrevious}
            aria-label="Previous image"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 text-navy-700 bg-white transition hover:bg-white/90 hover:text-navy-800"
          >
            <ArrowLeft size={20} />
          </button>
          <button
            type="button"
            onClick={goNext}
            aria-label="Next image"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/60 text-navy-700 bg-white transition hover:bg-white/90 hover:text-navy-800"
          >
            <ArrowRight size={20} />
          </button>
        </div>

        {/* Bottom link */}
        <div className="mt-10 flex justify-center">
          <Link
            href="/about"
            className="border-b border-lilac-500 pb-2 text-xs uppercase tracking-[0.2em] text-navy-700 transition hover:border-navy-700 hover:text-navy-800"
          >
            Explore Srishti Hospital →
          </Link>
        </div>
      </div>

      <style jsx global>{`
        @keyframes glanceFade {
          from {
            opacity: 0;

          }
          to {
            opacity: 1;
          }
        }
        .glance-fade {
          animation: glanceFade 900ms ease both;
        }
        @media (prefers-reduced-motion: reduce) {
          .glance-fade {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}
