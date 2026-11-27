"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import DeptIcon from "./DeptIcon";
import type { Dept } from "@/lib/data";

const GYNAE_POINTS = [
  "Pregnancy care and delivery",
  "Women's health check-ups",
  "Gynaecological surgery",
  "Fertility counselling",
];

function useReveal<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setVisible(true); io.disconnect(); }
    }, { threshold: 0.15 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, visible] as const;
}

export default function Specialities({ departments }: { departments: Dept[] }) {
  const gynae = departments.find(d => /gyn/i.test(d.name));
  const gynaeId = gynae?.id ?? "";
  const others = departments.filter(d => d !== gynae);

  const [headRef, headVisible] = useReveal<HTMLDivElement>();
  const [featRef, featVisible] = useReveal<HTMLDivElement>();
  const [imgFailed, setImgFailed] = useState(false);

  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false, progress: 0 });

  function updateEdges() {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setEdge({
      start: el.scrollLeft < 8,
      end: el.scrollLeft >= max - 8,
      progress: max > 0 ? el.scrollLeft / max : 0,
    });
  }
  useEffect(() => {
    updateEdges();
    window.addEventListener("resize", updateEdges);
    return () => window.removeEventListener("resize", updateEdges);
  }, [others.length]);

  const scrollBy = (dir: 1 | -1) =>
    track.current?.scrollBy({ left: dir * track.current.clientWidth * 0.8, behavior: "smooth" });

  // top = half the circle size minus 14. 146px circles -> 59, 158px circles -> 65
  const arrow =
    "absolute top-[59px] z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white text-navy-700 shadow-lg ring-1 ring-navy-700/10 transition hover:bg-navy-700 hover:text-white disabled:pointer-events-none disabled:opacity-0 sm:top-[65px]";

  return (
    <section className="mx-auto max-w-7xl px-4 py-20">
      {/* Heading */}
      <div ref={headRef} className={`flex items-center justify-center gap-3 transition duration-700 ${headVisible ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"}`}>
        <span className="h-9 w-9 rounded-tl-full rounded-br-sm bg-lilac-500" aria-hidden="true" />
        <h2 className="font-display text-5xl font-bold text-navy-700 md:text-6xl">Our departments</h2>
      </div>

      {/* Featured: Gynaecology */}
      <div ref={featRef} className={`relative mt-12 overflow-hidden rounded-3xl bg-navy-900 text-white transition duration-1000 ${featVisible ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"}`}>
        <div className="animate-spin-slow absolute -left-32 -top-32 h-[400px] w-[400px] rounded-full border-[32px] border-lilac-500/20 border-t-lilac-500/60" />
        <div className="relative grid items-center gap-8 p-8 md:grid-cols-2 md:p-14">
          <div>
            <span className="inline-block rounded-full bg-lilac-500 px-4 py-1 text-sm font-semibold text-navy-900">Our main speciality</span>
            <h3 className="mt-4 font-display text-6xl font-bold leading-none md:text-7xl">Obstetrics and Gynaecology</h3>
            <p className="mt-4 max-w-lg text-lg text-white/80">Caring for women at every stage of life, from routine check-ups to pregnancy and delivery, with specialists who listen and a team that stays with you.</p>
            <ul className="mt-6 grid gap-2 sm:grid-cols-2">
              {GYNAE_POINTS.map(p => (
                <li key={p} className="flex items-center gap-2 text-white/90">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lilac-500 text-navy-900">
                    <Check size={12} strokeWidth={3.5} aria-hidden="true" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href={`/appointments/new?department=${gynaeId}`} className="rounded-full bg-lilac-500 px-7 py-3 font-semibold text-navy-900 transition hover:bg-lilac-200">Book a consultation</Link>
              <Link href={`/doctors?department=${gynaeId}`} className="rounded-full border border-white/50 px-7 py-3 font-semibold transition hover:bg-white/10">Meet our doctors</Link>
            </div>
          </div>

          {/* Add public/departments/gynaecology.jpg (about 1200x900) */}
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-700 ring-4 ring-lilac-500/40">
            {imgFailed ? (
              <div className="flex h-full items-center justify-center text-lilac-200"><DeptIcon name="gynaecology" size={96} /></div>
            ) : (
              <Image src="/departments/gynaecology.jpg" alt="Gynaecology care at Srishti Hospital" fill sizes="(min-width: 768px) 50vw, 100vw"
                onError={() => setImgFailed(true)} className="object-cover" />
            )}
          </div>
        </div>
      </div>

      {/* Carousel of other departments */}
      <div className="relative mt-16">
        <button onClick={() => scrollBy(-1)} disabled={edge.start} aria-label="Previous departments" className={`${arrow} left-0 md:-left-5`}>
          <ChevronLeft size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>
        <button onClick={() => scrollBy(1)} disabled={edge.end} aria-label="Next departments" className={`${arrow} right-0 md:-right-5`}>
          <ChevronRight size={20} strokeWidth={2.5} aria-hidden="true" />
        </button>

        <ul ref={track} onScroll={updateEdges}
          className="flex scroll-px-8 snap-x snap-mandatory gap-6 overflow-x-auto scroll-smooth px-8 pb-10 pt-2 [&>li:first-child]:ml-auto [&>li:last-child]:mr-auto [mask-image:linear-gradient(to_right,transparent,black_32px,black_calc(100%-32px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {others.map(d => (
            <li key={d.id} className="w-[146px] shrink-0 snap-start sm:w-[158px]">
              <Link href={`/departments/${d.id}`} className="group flex flex-col items-center rounded-3xl text-center outline-none">
                <span className="flex h-[146px] w-[146px] items-center justify-center rounded-full bg-lilac-50 text-navy-700 ring-2 ring-transparent transition-all duration-300 group-hover:bg-navy-700 group-hover:text-white group-hover:shadow-[0_14px_36px_rgba(13,69,128,0.35)] group-hover:ring-lilac-500 group-focus-visible:shadow-[0_14px_36px_rgba(13,69,128,0.35)] group-focus-visible:ring-lilac-500 sm:h-[158px] sm:w-[158px]">
                  <DeptIcon name={d.name} size={72} />
                </span>
                <span className="mt-5 text-lg font-medium text-ink transition-colors group-hover:text-navy-700">{d.name}</span>
              </Link>
            </li>
          ))}
        </ul>

        {/* Scroll progress */}
        <div className="mx-auto h-1 w-40 rounded-full bg-lilac-200" aria-hidden="true">
          <div className="h-full w-1/4 rounded-full bg-navy-700 transition-[margin] duration-150"
            style={{ marginLeft: `${edge.progress * 75}%` }} />
        </div>
      </div>

      <div className="mt-8 text-center">
        <Link href="/departments" className="inline-block rounded-full border-2 border-navy-700 px-9 py-2.5 font-semibold text-navy-700 transition hover:bg-navy-700 hover:text-white">View all</Link>
      </div>
    </section>
  );
}