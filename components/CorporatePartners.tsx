import Image from "next/image";
import Link from "next/link";
import { ArrowRight, HeartHandshake, Phone } from "@/components/icons";
import { SITE } from "@/lib/site";
import HospitalEmail from "./HospitalEmail";

// The first three partners also appear on the homepage.
const partners = [
  { name: "Afford Plan", logo: "afford-plan.svg" },
  { name: "MGM Healthcare Chennai", logo: "mgm-healthcare.webp" },
  { name: "BHF", logo: "burn-healing-foundation.png" },
  { name: "AU Bank", logo: "au-bank.svg" },
  { name: "Radha Swami Satsang", logo: "radha-swami.svg" },
  { name: "S.S. Jain Subodh College", logo: "subodh-college.png" },
  { name: "Skema International Pvt Ltd", logo: "skema.png" },
  { name: "T & T Motors", logo: "tt-motors.jpg" },
  { name: "VGU", logo: "vgu.png" },
  { name: "Government Women Polytechnic College, Sanganer", logo: "women-polytechnic.jpg" },
  { name: "City International School", logo: "city-international.webp" },
  { name: "ABS Fujitsu", logo: "abs-fujitsu.png" },
  { name: "Bhagwati Ayurveda", logo: "bhagwati-ayurveda.png" },
  { name: "HexaHealth", logo: "hexahealth.svg" },
  { name: "Fairfield Hotel Marriott", logo: "fairfield.png" },
  { name: "Aavas Financiers Ltd", logo: "aavas.png" },
  { name: "Info Object", logo: "infoobjects.svg" },
  { name: "Mount Litera Zee School", logo: "mount-litera.png" },
  { name: "S.K. Finance", logo: "sk-finance.png" },
  { name: "Metacube", logo: "metacube.svg" },
  { name: "PBcare+", logo: "" },
  { name: "Practo", logo: "practo.svg" },
];

export default function CorporatePartners({ preview = false }: { preview?: boolean }) {
  const Heading = preview ? "h2" : "h1";
  const visible = preview ? partners.slice(0, 3) : partners;

  return (
    <section id="corporate-partners" aria-labelledby="corporate-heading" className="scroll-mt-36 bg-white pb-16 md:pb-20">
      <div className="relative isolate overflow-hidden bg-navy-900 text-white">
        <div className="absolute inset-y-0 right-0 -z-10 hidden w-1/2 lg:block">
          <Image src="/services/appointments.jpg" alt="" fill sizes="50vw" loading={preview ? "lazy" : "eager"} className="object-cover" />
          <div className="absolute inset-0 bg-linear-to-r from-navy-900 via-navy-900/30 to-navy-900/10" />
        </div>
        <div className="mx-auto max-w-7xl pt-14 pb-28 pr-14 pl-4 sm:pr-20 lg:pt-20 lg:pb-32">
          <p className="flex items-center gap-3 text-sm font-semibold tracking-widest text-lilac-200 uppercase">
            <HeartHandshake size={24} aria-hidden="true" /> Corporate partners
          </p>
          <Heading id="corporate-heading" className="mt-5 max-w-2xl font-display text-4xl leading-[1.08] font-bold sm:text-5xl lg:max-w-[60%] xl:text-6xl">
            Looking for a healthcare partner for your <em className="text-lilac-200">organization?</em>
          </Heading>
          <p className="mt-5 max-w-xl lg:max-w-[48%] text-lg text-white/90">
            We&rsquo;re here to care for your employees&rsquo; health. Talk to our team about health checkups, specialist consultations and treatment at Srishti Hospital.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a href={`tel:${SITE.helplineTel}`} className="inline-flex flex-wrap items-center gap-2 rounded-full bg-white px-5 py-3 font-semibold text-navy-900 transition-colors hover:bg-lilac-200">
              <Phone size={18} aria-hidden="true" /> Call us at {SITE.helplineDisplay}
            </a>
            <HospitalEmail className="font-medium text-white" />
          </div>
        </div>
      </div>

      <div className="relative mx-auto -mt-12 max-w-7xl pr-14 pl-4 sm:pr-20 min-[1400px]:pr-4">
        <ul aria-label="Our corporate partners" className="grid grid-cols-2 gap-3 sm:grid-cols-6 sm:gap-5 lg:grid-cols-12">
          {visible.map(({ name, logo }, index) => {
            const featured = index < 3;
            return (
              <li key={name} className={`flex flex-col items-center justify-between rounded-2xl bg-white text-center text-navy-900 ring-1 ring-navy-700/10 transition-shadow hover:shadow-lg ${featured ? "col-span-2 p-5 shadow-md lg:col-span-4" : "p-3 last:col-span-2 sm:col-span-2 sm:p-5 lg:col-span-3 lg:[&:nth-last-child(-n+3)]:col-span-4"}`}>
                <div className={`relative w-full ${featured ? "h-20 max-w-60 lg:h-24" : "h-16 max-w-44 sm:h-20"}`}>
                  {logo ? <Image
                    src={`/corporate/${logo}`}
                    alt=""
                    fill
                    unoptimized
                    className="object-contain"
                  /> : (
                    <span aria-hidden="true" className="grid h-full place-content-center font-display text-3xl font-bold text-[#1759b6]">
                      <span>PBcare<span className="text-[#eb6139]">+</span></span>
                    </span>
                  )}
                </div>
                <span className={`mt-4 text-balance ${featured ? "font-display text-xl font-semibold lg:text-2xl" : "text-sm sm:text-base"}`}>{name}</span>
              </li>
            );
          })}
        </ul>
        {preview && (
          <div className="mt-8 text-center">
            <Link href="/corporate-partners" className="group inline-flex items-center gap-2 font-semibold text-navy-700 hover:underline">
              View all {partners.length} corporate partners
              <ArrowRight size={18} aria-hidden="true" className="transition-transform motion-safe:group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
