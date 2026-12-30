"use client";
import { useSiteLanguage } from "./SiteLanguage";
import Link from "next/link";
import ScrollTop from "./ScrollTop";
import StoreButtons from "./StoreButtons";
import HospitalEmail from "./HospitalEmail";
import { SITE } from "@/lib/site";
import type { Dept } from "@/lib/data";

const PATIENTS = [
  ["Find a doctor", "/doctors"], ["Book an appointment", "/appointments/new"], ["Tests & treatments", "/services"],
  ["24×7 emergency", "/about#emergency"], ["My reports", "/dashboard/documents"],
  ["Patient stories", "/patient-stories"], ["Nursing at home", "/home-nursing"], ["Insurance", "/insurance"],
];

const ABOUT = [
  ["About us", "/about"], ["Employee Corner", "/employees"], ["Contact us", "/contact"],
  ["Corporate partners", "/corporate-partners"], ["Health blog", "/blogs"],
  ["International services", "/international"], ["FAQs", "/faq"],
  ["Privacy policy", "/privacy-policy"],
  ["Terms and conditions", "/terms-and-conditions"],
];

const heading = "font-display text-2xl font-bold text-navy-700";
const link = "block py-1.5 text-[15px] text-ink/80 hover:text-lilac-600";

export default function Footer({ departments }: { departments: Dept[] }) {
  const { tr, locale } = useSiteLanguage();
  return (
    <footer lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <div className="bg-lilac-50">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-[1.2fr_1fr_1fr_1fr_1.1fr]">
          <div>
            <h2 className={heading}>{tr("For patients")}</h2>
            <ul className="mt-3">{PATIENTS.map(([t, h]) => <li key={t}><Link href={h} className={link}>{tr(t)}</Link></li>)}</ul>
          </div>

          <div>
            <h2 className={heading}>{tr("Specialities")}</h2>
            <ul className="mt-3">
              {departments.slice(0, 10).map(d => (
  <li key={d.id}><Link href={`/departments/${d.id}`} className={link}>{tr(d.name)}</Link></li>
))}
              <li><Link href="/departments" className={`${link} font-semibold text-navy-700`}>{tr("More +")}</Link></li>
            </ul>
          </div>

          <div>
            <h2 className={heading}>{tr("Visit us")}</h2>
            <address className="mt-3 text-[15px] not-italic leading-relaxed text-ink/80">
              Srishti Hospital<br />Jaipur, Rajasthan<br />
              <a href={"tel:" + SITE.contactTel} className="hover:text-lilac-600">{SITE.contactNumber}</a><br />
              <HospitalEmail icon={false} className="text-sm text-navy-700" /><br />
              <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="hover:text-lilac-600">{tr("Get directions")}</a>
            </address>
            <p className="mt-4 text-sm font-semibold text-navy-700">{tr("OPD hours")}</p>
            <p className="text-[15px] text-ink/80">{tr("Mon to Sat, 10:00 AM to 4:00 PM")}</p>
            <p className="text-[15px] text-ink/80">{tr("24×7 emergency")}</p>
          </div>

          <div>
            <h2 className={heading}>{tr("Corporate")}</h2>
            <ul className="mt-3">{ABOUT.map(([t, h]) => <li key={t}><Link href={h} className={link}>{tr(t)}</Link></li>)}</ul>
          </div>

          <div>
            <h2 className={heading}>{tr("Download our app")}</h2>
            <div className="mt-4 space-y-3">
              <StoreButtons />
              <a href={"tel:" + SITE.emergencyTel} className="flex items-center justify-center gap-2 rounded-full bg-red-600 px-5 py-3 text-sm font-semibold text-white hover:bg-red-700">
                {tr("Emergency")} <bdi>+91 93762 66605</bdi>
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-navy-900 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 py-5 md:flex-row">
          <p className="font-display text-2xl font-bold">Srishti Hospital</p>
          <p className="text-xs text-white/70">Copyright © 2026 Srishti Hospital. All rights reserved.</p>
          <span className="flex flex-wrap items-center justify-center gap-4 text-sm">
            <Link href="/faq" className="hover:underline">{tr("FAQs")}</Link>
            <Link href="/privacy-policy" className="hover:underline">{tr("Privacy policy")}</Link>
            <Link href="/terms-and-conditions" className="hover:underline">{tr("Terms and conditions")}</Link>
          </span>
        </div>
      </div>
      <ScrollTop />
    </footer>
  );
}
