
"use client";

import { useEffect, useState } from "react";
import { ChevronUp } from "lucide-react";

export default function ScrollTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const handleScroll = () => setShow(window.scrollY > 500);

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Back to top"
      className="fixed bottom-6 right-24 z-40 flex h-12 w-12 items-center justify-center rounded-full border-4 border-lilac-500 bg-white text-navy-700 shadow-lg transition hover:bg-lilac-50 sm:right-24 max-sm:bottom-5 max-sm:right-20"
    >
      <ChevronUp size={20} strokeWidth={2.5} aria-hidden="true" />
    </button>
  );
}
