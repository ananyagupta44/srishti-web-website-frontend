import Link from "next/link";
import { House, HeartPulse, Pill } from "lucide-react";

const services = [
  { label: "Sample collection at home", icon: House, href: "/services?collection=home" },
  { label: "Nursing at home", icon: HeartPulse, href: "/home-nursing" },
  { label: "Pharmacy on door", icon: Pill, href: "/contact#pharmacy" },
];

export default function HomeServices({ onCollection, home }: { onCollection?: () => void; home?: boolean }) {
  const style = "flex items-center gap-3 rounded-2xl border border-navy-700/15 bg-white px-5 py-4 font-medium text-navy-700 shadow-sm transition hover:border-navy-700 aria-pressed:bg-navy-700 aria-pressed:text-white";
  return (
    <div className="mt-8 grid gap-3 md:grid-cols-3">
      {services.map(({ label, icon: Icon, href }, index) => {
        const content = <><Icon size={22} aria-hidden />{label}</>;
        return index === 0 && onCollection
          ? <button key={href} type="button" aria-pressed={home} className={style} onClick={onCollection}>{content}</button>
          : <Link key={href} className={style} href={href}>{content}</Link>;
      })}
    </div>
  );
}
