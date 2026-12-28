"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { X } from "@/components/icons";
import type { Story } from "@/lib/content";

const CSS = `
@keyframes sc-pulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.9);opacity:0}}
.sc-ring{animation:sc-pulse 2.2s ease-out infinite}
@media (prefers-reduced-motion:reduce){.sc-ring{animation:none;opacity:0}}
`;

function youtubeId(url: string) {
  const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
  return m?.[1] ?? null;
}

function PlayIcon({ size = 28 }: { size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l11-6.5a1 1 0 0 0 0-1.72l-11-6.5A1 1 0 0 0 8 5.5z" /></svg>;
}

export function VideoDialog({ story, onClose }: { story: Story; onClose: () => void }) {
  const [failed, setFailed] = useState(false);
  const yt = youtubeId(story.videoUrl);

  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = prev; };
  }, [onClose]);

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={`${story.name}: patient story`} onClick={onClose}
      className="animate-rise fixed inset-0 z-[70] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm">
      <div onClick={e => e.stopPropagation()} className="relative w-full max-w-4xl">
        <button type="button" onClick={onClose} autoFocus aria-label="Close video"
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/30"><X size={22} aria-hidden="true" /></button>
        <div className="relative aspect-video overflow-hidden rounded-2xl bg-black shadow-2xl">
          {yt ? (
            <iframe src={`https://www.youtube-nocookie.com/embed/${yt}?autoplay=1&rel=0`} title={`${story.name}: patient story`}
              allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen className="absolute inset-0 h-full w-full" />
          ) : failed ? (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 p-6 text-center text-white">
              <Image unoptimized={story.poster.startsWith("https://")} src={story.poster} alt="" fill sizes="900px" className="-z-0 object-cover opacity-30" />
              <p className="relative font-display text-3xl font-bold">Video coming soon</p>
              <p className="relative text-white/75">This story will be available shortly.</p>
            </div>
          ) : (
            <video src={story.videoUrl} poster={story.poster} controls autoPlay playsInline onError={() => setFailed(true)} className="absolute inset-0 h-full w-full" />
          )}
        </div>
        <p className="mt-4 text-white"><span className="font-display text-2xl font-bold">{story.name}</span><span className="ml-3 text-white/70">{story.treatment}</span></p>
      </div>
    </div>,
    document.body,
  );
}

// A poster tile with a play button. Clicking it opens the video in a dialog.
export default function StoryCard({ story, className = "" }: { story: Story; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <style>{CSS}</style>
      <button type="button" onClick={() => setOpen(true)} aria-label={`Play ${story.name}'s story`}
        className={`group relative block aspect-[3/4] w-full overflow-hidden rounded-3xl bg-navy-900 text-left text-white shadow-[0_18px_44px_rgba(7,24,48,0.45)] outline-none transition duration-500 hover:-translate-y-2 focus-visible:ring-4 focus-visible:ring-lilac-500 ${className}`}>
        <Image unoptimized={story.poster.startsWith("https://")} src={story.poster} alt="" fill sizes="(min-width: 1024px) 320px, 75vw" className="object-cover transition-transform duration-700 group-hover:scale-110" />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-900 via-navy-900/40 to-navy-900/10" />

        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold uppercase tracking-wider text-navy-700 backdrop-blur">{story.department}</span>
        {story.duration && <span className="absolute right-4 top-4 rounded-full bg-black/50 px-2.5 py-1 text-xs font-semibold backdrop-blur">{story.duration}</span>}

        <span className="absolute left-1/2 top-[38%] flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
          <span aria-hidden="true" className="sc-ring absolute h-20 w-20 rounded-full bg-white/60" />
          <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-white pl-1 text-navy-700 shadow-xl transition duration-300 group-hover:scale-110 group-hover:bg-lilac-500"><PlayIcon size={34} /></span>
        </span>

        <span className="absolute inset-x-0 bottom-0 block p-5">
          <span className="block text-sm text-white/80">{story.treatment}</span>
          <span className="mt-1 block font-display text-2xl font-bold leading-tight">{story.name}</span>
          <span className="mt-2 block text-sm italic text-white/85">&ldquo;{story.quote}&rdquo;</span>
        </span>
      </button>
      {open && <VideoDialog story={story} onClose={() => setOpen(false)} />}
    </>
  );
}
