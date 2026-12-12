"use client";
import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";

export type Slide = { src: string; alt: string; label: string };

const CSS = `@media (prefers-reduced-motion:reduce){.gs-img{transition:opacity .01s!important;transform:none!important}}`;

// Photo tile that slowly cross-fades between pictures. Children sit on top (title, badge).
export default function GlanceSlides({ slides, children }: { slides: Slide[]; children?: ReactNode }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(() => setI(n => (n + 1) % slides.length), 4500);
    return () => clearInterval(t);
  }, [paused, slides.length]);

  return (
    <div className="absolute inset-0" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}>
      <style>{CSS}</style>
      {slides.map((s, idx) => (
        <Image key={s.src} src={s.src} alt={idx === i ? s.alt : ""} fill priority={idx === 0} sizes="(min-width: 768px) 50vw, 100vw"
          className={`gs-img object-cover transition-[opacity,transform] duration-[1400ms] ease-out ${idx === i ? "scale-110 opacity-100" : "scale-100 opacity-0"}`}
          style={{ transitionDuration: idx === i ? "1400ms, 7000ms" : "1400ms, 1400ms" }} />
      ))}
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-900/95 via-navy-900/30 to-navy-900/10" />

      {children}

      <span key={slides[i].label} className="animate-rise absolute left-5 top-5 rounded-full bg-white/90 px-4 py-1.5 text-sm font-bold text-navy-700 shadow-lg backdrop-blur">{slides[i].label}</span>

      <div className="absolute bottom-6 right-6 flex gap-2" role="group" aria-label="Choose a photo">
        {slides.map((s, idx) => (
          <button key={s.src} type="button" aria-label={`Show ${s.label}`} aria-current={idx === i} onClick={() => setI(idx)}
            className={`h-2.5 rounded-full transition-all ${idx === i ? "w-7 bg-lilac-500" : "w-2.5 bg-white/60 hover:bg-white"}`} />
        ))}
      </div>
    </div>
  );
}
