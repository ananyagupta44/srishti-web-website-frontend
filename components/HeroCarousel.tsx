"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "@/components/icons";

const INTERVAL = 3_000; // 8 seconds

// Image-only banners, read from /public/hero/1.jpg, 2.jpg, 3.jpg ...
// To add a banner: put its file in /public/hero and add one line to SLIDES below.
//   image:   the banner. Any size with the same shape as your current ones (about 1089 x 376) shows in full.
//   mobile:  optional picture for phones (about 800 x 1000), for example "/hero/1-mobile.jpg".
//            If EVERY slide has one, phones get a tall 4:5 hero. Without it, phones show the whole wide
//            banner, scaled down to the screen width.
//   alt:     describe the banner for screen readers (include any text that is baked into the picture)
//   href:    optional, makes the whole banner clickable
interface Slide { image: string; mobile?: string; alt: string; href?: string }

const SLIDES: Slide[] = [
  { image: "/hero/4.jpeg", alt: "Srishti Hospital: request an appointment", href: "/appointments/new" },
  { image: "/hero/2.jpeg", alt: "Srishti Hospital: tests and health check-ups", href: "/appointments/new?type=TEST" },
  { image: "/hero/3.jpeg", alt: "Srishti Hospital: international patients are welcome", href: "/international" },
  { image: "/hero/1.jpeg", alt: "Srishti Hospital: emergency services", href: "/about#emergency" },

];

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(notify: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", notify);
  return () => query.removeEventListener("change", notify);
}

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduceMotion = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const go = (n: number) => setI((n + SLIDES.length) % SLIDES.length);


  // Restarts whenever the slide changes, so clicking next/prev resets the countdown
  useEffect(() => {
    if (paused || reduceMotion) return;
    const t = setTimeout(() => setI(c => (c + 1) % SLIDES.length), INTERVAL);
    return () => clearTimeout(t);
  }, [i, paused, reduceMotion]);

  // The banner keeps its own shape (about 1089 x 376, roughly 2.9 : 1) at every width, so all of it is visible.
  // If every slide has a phone picture (about 4 : 5), phones get a taller hero instead.
  const hasMobile = SLIDES.every(s => s.mobile);
  const shape = hasMobile ? "aspect-[4/5] md:aspect-[1089/376]" : "aspect-[1089/376]";

  return (
    // md:mb-24 cancels the quick panel's overlap (the panel used to sit over the bottom of the hero), so it
    // no longer covers the banner. If a gap or an overlap remains, change this value.
    <section aria-roledescription="carousel" aria-label="Highlights"
      onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
      onTouchStart={e => { setPaused(true); touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; }}
      onTouchEnd={e => {
        setPaused(false);
        const s = touch.current; touch.current = null;
        if (!s) return;
        const dx = e.changedTouches[0].clientX - s.x, dy = e.changedTouches[0].clientY - s.y;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) go(i + (dx < 0 ? 1 : -1)); // a sideways swipe, not a scroll
      }}
      className="relative w-full bg-white">
      <div className={`relative w-full overflow-hidden bg-navy-900 text-white ${shape}`}>
        {SLIDES.map((s, n) => {
          const picture = (
            <>
              <Image src={s.image} alt={s.alt} fill priority={n === 0} sizes="100vw" className={`object-cover ${s.mobile ? "hidden md:block" : ""}`} />
              {s.mobile && <Image src={s.mobile} alt={s.alt} fill priority={n === 0} sizes="100vw" className="object-cover md:hidden" />}
            </>
          );
          return (
            <div key={s.image} aria-hidden={n !== i} inert={n !== i}
              className={`absolute inset-0 transition-opacity duration-700 motion-reduce:transition-none ${n === i ? "opacity-100" : "opacity-0"}`}>
              {s.href ? <Link href={s.href} className="absolute inset-0 block" aria-label={s.alt}>{picture}</Link> : picture}
            </div>
          );
        })}

        {/* Arrows: hidden on phones, where swiping and the dots do the job */}
        <button onClick={() => go(i - 1)} aria-label="Previous banner"
          className="absolute left-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur hover:bg-black/55 sm:flex md:left-4 md:h-11 md:w-11">
          <ChevronLeft size={22} aria-hidden="true" />
        </button>
        <button onClick={() => go(i + 1)} aria-label="Next banner"
          className="absolute right-2 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur hover:bg-black/55 sm:flex md:right-4 md:h-11 md:w-11">
          <ChevronRight size={22} aria-hidden="true" />
        </button>
      </div>

      {/* Dots sit below the banner, so they never cover the artwork */}
      <div className="flex justify-center py-1">
        {SLIDES.map((s, n) => (
          <button key={s.image} onClick={() => setI(n)} aria-label={`Go to banner ${n + 1}`} aria-current={n === i} className="p-1.5">
            <span className={`block h-2.5 rounded-full transition-all ${n === i ? "w-8 bg-navy-700" : "w-2.5 bg-navy-700/30"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
