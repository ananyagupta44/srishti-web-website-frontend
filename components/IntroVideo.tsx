
"use client";

import { useEffect, useState } from "react";
import { X, HeartPulse } from "lucide-react";

export default function IntroVideo() {
  const [show, setShow] = useState(false);
  const [entered, setEntered] = useState(false);
  const [videoReady, setVideoReady] = useState(false);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const dismissed = sessionStorage.getItem("srishti-intro-dismissed");

    if (dismissed) return;

    let frame = requestAnimationFrame(() => {
      setShow(true);
      frame = requestAnimationFrame(() => setEntered(true));
    });

    return () => cancelAnimationFrame(frame);
  }, []);

  const closeIntro = () => {
    if (exiting) return;

    setExiting(true);
    sessionStorage.setItem("srishti-intro-dismissed", "true");

    setTimeout(() => {
      setShow(false);
    }, 1000);
  };

  if (!show) return null;

  return (
    <div
      data-site-intro=""
      className={`fixed inset-0 z-[9999] h-[100dvh] w-full overflow-hidden bg-[#07172f] transition-opacity duration-1000 ease-in-out ${
        entered && !exiting ? "opacity-100" : "opacity-0"
      }`}
    >
      {/* Background video */}
      <video
        autoPlay
        muted
        playsInline
        preload="auto"
        poster="/videos/hospital-poster.jpg"
        onCanPlay={() => setVideoReady(true)}
        onError={() => setVideoReady(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-[1800ms] ease-in-out ${
          videoReady ? "opacity-100" : "opacity-0"
        }`}
      >
        <source
          src="/videos/hospital-intro.mp4"
          type="video/mp4"
        />
      </video>

      {/* Dark overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-[#07172f]/45 via-[#07172f]/15 to-[#07172f]/55" />

      {/* Loading screen */}
      <div
        className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#07172f] transition-opacity duration-1000 ${
          videoReady ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        {/* Animated rings */}
        <div className="relative mb-9 flex h-24 w-24 items-center justify-center">
          <div className="absolute inset-0 animate-ping rounded-full border border-[#c5b4ed]/30" />
          <div className="absolute inset-2 animate-[spin_8s_linear_infinite] rounded-full border border-dashed border-[#c5b4ed]/50" />
          <div className="absolute inset-4 rounded-full border border-[#c5b4ed]/30" />

          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#c5b4ed]/15 text-[#d9cdf7]">
            <HeartPulse size={29} strokeWidth={1.5} />
          </div>
        </div>

        {/* Hospital branding */}
        <p className="text-2xl font-semibold tracking-[0.18em] text-white">
          SRISHTI
        </p>

        <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.38em] text-[#c5b4ed]">
          Hospital
        </p>

        {/* Loading indicator */}
        <div className="mt-10 h-[2px] w-36 overflow-hidden rounded-full bg-white/15">
          <div className="h-full w-1/2 animate-[loading_1.5s_ease-in-out_infinite] rounded-full bg-[#c5b4ed]" />
        </div>

        <p className="mt-4 text-[10px] uppercase tracking-[0.25em] text-white/45">
          Preparing your experience
        </p>
      </div>

      {/* Enter website button */}
      <button
        onClick={closeIntro}
        aria-label="Enter website"
        className={`absolute bottom-9 left-1/2 z-30 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full border border-white/60 bg-white/15 text-white shadow-xl backdrop-blur-md transition-all duration-500 hover:scale-110 hover:bg-white hover:text-[#07172f] ${
          videoReady ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      >
        <X size={27} strokeWidth={1.7} />
      </button>
    </div>
  );
}
