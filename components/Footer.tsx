import Link from "next/link";
import ScrollTop from "./ScrollTop";
import StoreButtons from "./StoreButtons";
import type { Dept } from "@/lib/data";

const PATIENTS = [
  ["Find a doctor", "/doctors"], ["Book appointment", "/appointments/new"], ["Tests & treatments", "/services"],
  ["Emergency 24x7", "/emergency"],  ["My reports", "/dashboard/documents"],
  ["Patient testimonials", "/testimonials"], ["Disclaimer", "/disclaimer"], ["Terms & conditions", "/terms"],
  ["Privacy policy", "/privacy"], ["Refund & cancellations", "/refunds"], ["Patient registration consent", "/consent"],
  ["Ambulance services", "/ambulance"],
];

const ABOUT = [
  ["Corporate partners", "/corporate-partners"], ["About us", "/about"], ["Help desk", "/help"], ["Blogs", "/blogs"], ["Careers", "/careers"],
  ["Feedback", "/feedback"], ["Contact us", "/contact"], ["News & events", "/news"],
  ["International patients", "/international"], ["FAQs", "/faq"], ["Sitemap", "/sitemap"],
];
const SOCIAL = [["Facebook", "f"], ["X", "X"], ["LinkedIn", "in"], ["Instagram", "ig"], ["YouTube", "yt"]];

const heading = "font-display text-2xl font-bold text-navy-700";
const link = "block py-1.5 text-[15px] text-ink/80 hover:text-lilac-600";

export default function Footer({ departments }: { departments: Dept[] }) {
  return (
    <footer>
      <div className="bg-lilac-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1.1fr]">
          <div>
            <h2 className={heading}>For patients</h2>
            <ul className="mt-3">{PATIENTS.map(([t, h]) => <li key={t}><Link href={h} className={link}>{t}</Link></li>)}</ul>
          </div>

          <div>
            <h2 className={heading}>Specialities</h2>
            <ul className="mt-3">
              {departments.slice(0, 10).map(d => (
  <li key={d.id}><Link href={`/departments/${d.id}`} className={link}>{d.name}</Link></li>
))}
              <li><Link href="/departments" className={`${link} font-semibold text-navy-700`}>More +</Link></li>
            </ul>
          </div>

          <div>
            <h2 className={heading}>Visit us</h2>
            <address className="mt-3 text-[15px] not-italic leading-relaxed text-ink/80">
              Srishti Hospital<br />Jaipur, Rajasthan<br />
              <a href="tel:+919376266610" className="hover:text-lilac-600">+91 93762 66605</a><br />
              <a href="mailto:info@srishtihospital.example" className="hover:text-lilac-600">info@srishtihospital.example</a>
            </address>
            <p className="mt-4 text-sm font-semibold text-navy-700">OPD hours</p>
            <p className="text-[15px] text-ink/80">Mon to Sat, 10:00 AM to 4:00 PM</p>
            <p className="text-[15px] text-ink/80">Emergency: 24x7</p>
          </div>

          <div>
            <h2 className={heading}>Corporate</h2>
            <ul className="mt-3">{ABOUT.map(([t, h]) => <li key={t}><Link href={h} className={link}>{t}</Link></li>)}</ul>
          </div>

          <div>
            <h2 className={heading}>Download our app</h2>
            <div className="mt-4 space-y-3">
              <StoreButtons/>
              <a href="tel:+919376266610" className="flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700">
                Emergency +919376266605
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row">
          <p className="font-display text-2xl font-bold">Srishti Hospital</p>
          <p className="text-xs text-white/70">Copyright © 2026 Srishti Hospital. All rights reserved.</p>
          <ul className="flex gap-2">
            {SOCIAL.map(([name, short]) => (
              <li key={name}>
                <a href="#" aria-label={name} className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-xs font-bold hover:bg-lilac-500 hover:text-navy-900">{short}</a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ScrollTop />
    </footer>
  );
}