"use client";
import { useCare } from "./language";

import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "@/components/icons";

// Pexels photos by AXP Photography, Manish Jangid, Abhishek Shekhawat and Sagar Soneji.
const landmarks = [
  { name: "Hawa Mahal", photo: 19149595, alt: "The pink sandstone windows of Hawa Mahal" },
  { name: "Amber Fort", photo: 36470303, alt: "Rooftops of Amber Fort at sunset" },
  { name: "Jal Mahal", photo: 36470339, alt: "Jal Mahal surrounded by Man Sagar Lake" },
  { name: "City Palace", photo: 19149576, alt: "Ornate architecture of Jaipur's City Palace" },
  { name: "Jantar Mantar", photo: 37967925, alt: "Astronomical instruments at Jantar Mantar" },
  { name: "Patrika Gate", photo: 19195936, alt: "Colourful painted arches inside Patrika Gate" },
  { name: "Nahargarh Fort", photo: 3581368, alt: "The wall of Nahargarh Fort overlooking Jaipur" },
  { name: "Albert Hall Museum", photo: 19149596, alt: "The domed facade of Albert Hall Museum" },
  { name: "Gaitor Ki Chhatriyan", photo: 19149570, alt: "Carved stone cenotaphs with domed roofs at Gaitor" },
];

const control = "grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 transition-colors hover:bg-white/30";

function LandmarkPhoto({ photo, alt, name, featured }: typeof landmarks[number] & { featured: boolean }) {
  const [useOriginal, setUseOriginal] = useState(false);

  return (
    <Image
      fill
      src={`/services/jaipur-${photo}.jpg`}
      alt={alt}
      loading="eager"
      unoptimized={useOriginal}
      onError={() => setUseOriginal(true)}
      sizes={featured ? "(min-width: 768px) 390px, 60vw" : "(min-width: 1024px) 200px, (min-width: 640px) 33vw, 50vw"}
      className={`object-cover ${name === "Jal Mahal" ? "object-bottom" : ""} transition-transform duration-700 ease-out motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110`}
    />
  );
}

export default function JaipurGallery() {
  const { tr } = useCare();
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const selected = landmarks[active ?? 0];

  function move(step: number) {
    setActive(current => current === null ? null : (current + step + landmarks.length) % landmarks.length);
  }

  const previews = landmarks.map(({ name, photo, alt }, index) => {
    const featured = index < 3;
    return (
      <button
        key={name}
        type="button"
        aria-label={tr("View photo") + " · " + name}
        aria-haspopup="dialog"
        onClick={() => {
          setActive(index);
          dialog.current?.showModal();
        }}
        className={`group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl bg-navy-900 text-white shadow-lg outline-offset-4 ${featured ? "self-stretch" : "aspect-[4/5] min-h-36"} ${index === 0 ? "row-span-2 rounded-t-full rounded-b-3xl ring-1 ring-[#b34659]/50 ring-offset-4 ring-offset-[#fff8f6]" : ""}`}
      >
        <LandmarkPhoto name={name} photo={photo} alt={alt} featured={featured} />
        <span className="absolute inset-0 bg-linear-to-t from-black/85 via-black/10 to-transparent" />
        <span className={`absolute inset-x-0 bottom-0 flex items-center justify-between text-left font-display text-sm leading-tight font-semibold min-[420px]:text-base ${featured ? "p-2 sm:p-5 sm:text-2xl" : "p-3 sm:p-4 sm:text-lg"}`}>
          {name}
          {featured && <ArrowUpRight size={18} aria-hidden="true" className="max-[440px]:!hidden transition-transform motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" />}
        </span>
      </button>
    );
  });

  return (
    <>
      <div className="mx-auto grid h-[clamp(16rem,65vw,32rem)] lg:h-[clamp(22rem,38vw,32rem)] w-full max-w-2xl grid-cols-[1.35fr_1fr] grid-rows-2 gap-3 sm:gap-5">
        {previews.slice(0, 3)}
      </div>
      <div className="lg:col-span-2">
        <h3 className="font-display text-3xl font-bold text-navy-700">{tr("More places to explore in Jaipur")}</h3>
        <p className="mt-2 max-w-2xl text-ink/75">
          {tr("Your family can explore Jaipur between visits. If you would like to join them, check with your care team first.")}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-6">
          {previews.slice(3)}
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setActive(null)}
        aria-label={tr("Jaipur landmarks")}
        className="m-auto w-[min(94vw,60rem)] rounded-3xl bg-navy-900 text-white backdrop:bg-navy-900/85 backdrop:backdrop-blur-sm"
        onKeyDown={event => {
          if (event.key === "ArrowLeft") move(-1);
          if (event.key === "ArrowRight") move(1);
        }}
        onClick={event => {
          if (event.target === event.currentTarget) dialog.current?.close();
        }}
      >
        <div className="relative h-[min(70dvh,42rem)] bg-black/30">
          {active !== null && (
            <Image
              key={selected.photo}
              fill
              unoptimized
              loading="eager"
              src={`/services/jaipur-${selected.photo}.jpg`}
              alt={selected.alt}
              className="animate-rise object-contain"
            />
          )}
          <button type="button" aria-label={tr("Close gallery")} className={`${control} absolute top-3 right-3 bg-navy-900/90! hover:bg-navy-700!`} onClick={() => dialog.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="flex items-center justify-between p-4">
          <button type="button" aria-label={tr("Previous photo")} className={control} onClick={() => move(-1)}>
            <ChevronLeft aria-hidden="true" />
          </button>
          <p aria-live="polite" className="px-2 text-center font-display text-lg sm:text-xl">
            {selected.name}
            <span className="block text-xs text-lilac-200">{(active ?? 0) + 1} of {landmarks.length}</span>
          </p>
          <button type="button" aria-label={tr("Next photo")} className={control} onClick={() => move(1)}>
            <ChevronRight aria-hidden="true" />
          </button>
        </div>
      </dialog>
    </>
  );
}