import type { Metadata } from "next";
import Image from "next/image";
import { connection } from "next/server";
import {
  ClipboardCheck,
  Clock,
  HeartHandshake,
  HomeHeart,
  Phone,
  Send,
  ShieldCheck,
  Smartphone,
} from "@/components/icons";
import Reveal from "@/components/Reveal";
import { nextDates } from "@/lib/slots";
import { SERVICES } from "./services";
import RequestLink from "./RequestLink";
import NursingRequestForm from "./NursingRequestForm";
import HeroCarousel from "./HeroCaraouselHomeNursing";

export const instant = false;

export const metadata: Metadata = {
  title: "Nursing at home | Srishti Hospital",
  description:
    "Hospital-grade nursing care in the comfort of your home. Schedule certified nurses for post-op care, injections, wound dressing, and elder care.",
};

interface HomeNursingService {
  id: number;
  name: string;
  description: string;
  price: number | null;
  active: boolean;
}

const SERVICE_IMAGES = [
  "https://images.unsplash.com/photo-1576765608535-5f04d1e3f289?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1584515933487-779824d29309?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1631815588090-d4bfec5b1ccb?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1581056771107-24ca5f033842?auto=format&fit=crop&w=900&q=80",
];

const STEPS = [
  {
    icon: Send,
    title: "Choose your care",
    text: "Pick the nursing service, preferred date, and a convenient Morning, Afternoon, or Evening slot.",
  },
  {
    icon: Phone,
    title: "Care coordinator call",
    text: "Our nursing desk reviews your requirements and confirms the assigned nurse.",
  },
  {
    icon: Smartphone,
    title: "Care at your doorstep",
    text: "A verified Srishti nurse arrives on schedule and updates your care record in the app.",
  },
];

const TRUST_POINTS = [
  {
    icon: ShieldCheck,
    title: "Hospital-Verified Nurses",
    text: "GNM & B.Sc. qualified nurses trained under Srishti clinical protocols.",
  },
  {
    icon: Clock,
    title: "Flexible Visit Windows",
    text: "Book single visits, daily dressings, or multi-day post-surgery support.",
  },
  {
    icon: HeartHandshake,
    title: "Compassionate Family Care",
    text: "Gentle, unhurried bedside attention for seniors, new mothers, and recovering patients.",
  },
];

async function getHomeNursingServices(): Promise<HomeNursingService[]> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8080/api";
  try {
    const res = await fetch(`${baseUrl}/home-nursing-services?activeOnly=true`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

export default async function HomeNursingPage() {
  await connection();
  const minDate = nextDates(1)[0];
  const apiServices = await getHomeNursingServices();

  const displayServices =
    apiServices.length > 0
      ? apiServices.map((s, idx) => {
          const matchedStatic =
            SERVICES.find((st) => st.title.toLowerCase() === s.name.toLowerCase()) ??
            SERVICES[idx % SERVICES.length];
          return {
            key: String(s.id),
            selectValue: String(s.id),
            title: s.name,
            text: s.description,
            price: s.price,
            icon: matchedStatic?.icon ?? HomeHeart,
            image: SERVICE_IMAGES[idx % SERVICE_IMAGES.length],
          };
        })
      : SERVICES.map((s, idx) => ({
          key: s.title,
          selectValue: s.title,
          title: s.title,
          text: s.text,
          price: null as number | null,
          icon: s.icon,
          image: SERVICE_IMAGES[idx % SERVICE_IMAGES.length],
        }));

  return (
    <>
      {/* Full-bleed rotating background hero */}
      <HeroCarousel />

      {/* What We Offer at Home (Responsive Grid) */}
      <section id="services" className="scroll-mt-20 bg-white py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end md:gap-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-lilac-600 sm:text-sm">
                Our Home Care Menu
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold leading-tight text-navy-700 sm:text-5xl lg:text-6xl">
                What we offer at home
              </h2>
            </div>
            <p className="max-w-md text-sm text-ink/70 sm:text-base">
              Tap any service card below to jump to the booking form with that care type pre-selected.
            </p>
          </div>

          <ul className="mt-8 grid grid-cols-1 gap-5 sm:mt-12 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
            {displayServices.map((s, i) => (
              <li key={s.key} className="h-full">
                <Reveal delay={i * 60}>
                  <RequestLink
                    service={s.selectValue}
                    className="group flex h-full flex-col overflow-hidden rounded-2xl border border-navy-700/10 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-lilac-400 hover:shadow-[0_20px_45px_rgba(13,69,128,0.16)] sm:rounded-3xl"
                  >
                    {/* Responsive Card Image Header */}
                    <div className="relative h-40 w-full overflow-hidden bg-lilac-100 sm:h-48">
                      <Image
                        fill
                        unoptimized
                        src={s.image}
                        alt={s.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-navy-950/55 via-transparent to-transparent" />

                      <span className="absolute bottom-3 left-4 flex h-10 w-10 items-center justify-center rounded-xl bg-navy-700 text-white shadow-md ring-2 ring-white sm:h-11 sm:w-11">
                        <s.icon size={20} aria-hidden="true" />
                      </span>

                      {s.price != null && (
                        <span className="absolute right-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy-800 shadow-sm backdrop-blur-sm sm:px-3.5 sm:text-sm">
                          ₹{s.price}
                        </span>
                      )}
                    </div>

                    {/* Responsive Card Body */}
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <h3 className="font-display text-xl font-bold leading-snug text-navy-700 group-hover:text-navy-900 sm:text-2xl">
                        {s.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink/75">
                        {s.text}
                      </p>

                      <div className="mt-auto pt-4 sm:pt-5">
                        <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy-700 transition group-hover:text-lilac-700">
                          Request this service
                          <span
                            aria-hidden="true"
                            className="transition-transform group-hover:translate-x-1"
                          >
                            →
                          </span>
                        </span>
                      </div>
                    </div>
                  </RequestLink>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How Home Nursing Works (Responsive Timeline on Mobile -> 3-Col Grid on Desktop) */}
      <section className="bg-lilac-50/80 py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-wider text-lilac-600 sm:text-sm">
              Simple 3-Step Process
            </span>
            <h2 className="mt-1 font-display text-3xl font-bold leading-tight text-navy-700 sm:text-5xl lg:text-6xl">
              How nursing at home works
            </h2>
          </div>

          <ol className="relative mt-8 grid grid-cols-1 gap-5 sm:mt-12 md:grid-cols-3 md:gap-8">
            {/* Desktop Horizontal Connector Line */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[16%] right-[16%] top-14 hidden h-0.5 bg-gradient-to-r from-lilac-300 via-navy-700/25 to-lilac-300 md:block"
            />

            {STEPS.map((s, i) => (
              <li
                key={s.title}
                className="relative flex items-start gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-navy-700/10 sm:p-7 md:block md:rounded-3xl"
              >
                {/* Mobile Vertical Connector Line */}
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute bottom-[-20px] left-11 top-16 w-0.5 bg-lilac-300 md:hidden"
                  />
                )}

                <div className="relative z-10 flex shrink-0 items-center justify-between md:w-full">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy-700 text-white shadow-md shadow-navy-700/20 sm:h-14 sm:w-14">
                    <s.icon size={22} aria-hidden="true" />
                  </span>
                  <span className="hidden font-display text-4xl font-bold text-lilac-300 md:block">
                    0{i + 1}
                  </span>
                </div>

                <div className="min-w-0 flex-1 md:mt-5">
                  <div className="flex items-center gap-2">
                    <span className="font-display text-lg font-bold text-lilac-600 md:hidden">
                      0{i + 1}.
                    </span>
                    <h3 className="font-display text-xl font-bold text-navy-700 sm:text-2xl">
                      {s.title}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink/75">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Request Form + Trust Section */}
      <section id="request" className="scroll-mt-24 bg-white py-14 sm:py-20">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <div className="flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-lilac-600 sm:text-sm">
                Schedule Your Visit
              </span>
              <h2 className="mt-1 font-display text-3xl font-bold leading-tight text-navy-700 sm:text-5xl lg:text-6xl">
                Send us a request
              </h2>
              <p className="mt-3 max-w-md text-base text-ink/75 sm:mt-4 sm:text-lg">
                Choose your service, date, and preferred time window. Our nursing team will confirm
                your visit promptly.
              </p>

              {/* Trust Pillars */}
              <div className="mt-6 space-y-3 sm:mt-8 sm:space-y-4">
                {TRUST_POINTS.map((item) => (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-navy-700/10 bg-lilac-50/50 p-4 sm:gap-4"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy-700 text-white">
                      <item.icon size={20} aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold text-navy-800 sm:text-base">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink/70 sm:text-sm">
                        {item.text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-navy-900 px-4 py-3.5 text-white sm:mt-8 sm:px-5 sm:py-4">
              <ClipboardCheck size={22} className="shrink-0 text-lilac-300" aria-hidden="true" />
              <span className="text-xs font-medium leading-relaxed sm:text-sm">
                No online payment required now. Pay after confirmation or at the time of visit.
              </span>
            </div>
          </div>

          <div className="lg:sticky lg:top-28 lg:h-fit">
            <NursingRequestForm minDate={minDate} initialServices={apiServices} />
          </div>
        </div>
      </section>
    </>
  );
}
