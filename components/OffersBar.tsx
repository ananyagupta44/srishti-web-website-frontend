import Link from "next/link";
import { Megaphone } from "@/components/icons";
import { getOffers } from "@/lib/content";

const CSS = `
@keyframes ob-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}
.ob-track{animation:ob-scroll 38s linear infinite}
.ob-wrap:hover .ob-track,.ob-wrap:focus-within .ob-track{animation-play-state:paused}
@media (prefers-reduced-motion:reduce){.ob-track{animation:none}.ob-wrap{overflow-x:auto}}
`;

// A slim red strip of scrolling offers. Hover or focus pauses it.
export default async function OffersBar() {
  const offers = await getOffers();
  if (!offers.length) return null;

  // The list is rendered twice inside one track, so the loop has no gap.
  const items = (copy: boolean) => offers.map(o => (
    <li key={(copy ? "b" : "a") + o.id} aria-hidden={copy || undefined} className="flex shrink-0 items-center gap-3 px-6 text-sm font-semibold md:text-[15px]">
      {o.href ? <Link href={o.href} tabIndex={copy ? -1 : 0} className="underline-offset-4 hover:underline">{o.text}</Link> : <span>{o.text}</span>}
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-white/60" />
    </li>
  ));

  return (
    <div role="region" aria-label="Offers" className="relative flex items-stretch bg-gradient-to-r from-red-700 via-red-600 to-red-700 text-white">
      <style>{CSS}</style>
      <span className="relative z-10 flex shrink-0 items-center gap-2 bg-white px-4 text-xs font-extrabold uppercase tracking-widest text-red-600 shadow-[6px_0_12px_-4px_rgba(0,0,0,0.3)] md:px-6">
        <Megaphone size={16} aria-hidden="true" /> Offers
      </span>
      <div className="ob-wrap relative flex-1 overflow-hidden py-2.5">
        <ul className="ob-track flex w-max">{items(false)}{items(true)}</ul>
      </div>
    </div>
  );
}
