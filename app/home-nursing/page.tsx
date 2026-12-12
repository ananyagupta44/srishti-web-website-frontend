import type { Metadata } from "next";
import { connection } from "next/server";
import { ClipboardCheck, HomeHeart, Phone, Send, Smartphone } from "@/components/icons";
import Reveal from "@/components/Reveal";
import { nextDates } from "@/lib/slots";
import { SERVICES } from "./services";
import RequestLink from "./RequestLink";
import NursingRequestForm from "./NursingRequestForm";

export const instant = false;

export const metadata: Metadata = {
  title: "Home nursing | Srishti Hospital",
  description: "Send a request for nursing care at home. Our team will call you, and you can book in the Srishti app.",
};

// Placeholder wording: edit to match how requests are handled.
const STEPS = [
  { icon: Send, title: "Send a request", text: "Tell us what care you need." },
  { icon: Phone, title: "We call you", text: "Our team talks through your needs." },
  { icon: Smartphone, title: "Book in the app", text: "Book and manage visits in the Srishti app." },
];

export default async function HomeNursingPage() {
  await connection();
  const minDate = nextDates(1)[0];

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy-900 text-white">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_80%_40%,rgba(255,255,255,0.14),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-20 md:grid-cols-[1.2fr_1fr] md:py-28">
          <div>
            <h1 className="font-display text-5xl font-bold leading-[0.95] md:text-7xl">Nursing care, at home.</h1>
            <p className="mt-5 max-w-md text-xl text-white/80">Send a request and our team will call you.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a href="#request" className="rounded-full bg-lilac-500 px-8 py-3.5 font-semibold text-navy-900 transition-colors hover:bg-lilac-200">Send a request</a>
              <span className="text-sm text-white/70">Booking is in the Srishti app.</span>
            </div>
          </div>
          <div aria-hidden="true" className="hidden justify-center md:flex">
            <span className="flex h-64 w-64 items-center justify-center rounded-full bg-gradient-to-br from-lilac-500 to-navy-700 shadow-[0_0_80px_rgba(255,255,255,0.18)] ring-8 ring-white/10">
              <HomeHeart size={120} className="text-white" />
            </span>
          </div>
        </div>
      </section>

      {/* Services */}
      <section className="bg-white py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">What we offer at home</h2>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((s, i) => (
              <li key={s.title}>
                <Reveal delay={i * 60}>
                  <RequestLink service={s.title} className="group flex h-full flex-col gap-4 rounded-3xl bg-lilac-50 p-6 ring-1 ring-navy-700/10 transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_rgba(13,69,128,0.22)]">
                    <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-700 text-white"><s.icon size={28} aria-hidden="true" /></span>
                    <span>
                      <span className="block font-display text-2xl font-bold leading-tight text-navy-700">{s.title}</span>
                      <span className="mt-1 block text-ink/75">{s.text}</span>
                    </span>
                    <span className="mt-auto text-sm font-semibold text-navy-700 underline-offset-4 group-hover:underline">Request this</span>
                  </RequestLink>
                </Reveal>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-lilac-50 py-20">
        <div className="mx-auto max-w-7xl px-4">
          <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="flex gap-4">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-navy-700 text-white"><s.icon size={24} aria-hidden="true" /></span>
                <div>
                  <p className="font-display text-3xl font-bold leading-tight text-navy-700"><span className="text-lilac-600">0{i + 1}</span> {s.title}</p>
                  <p className="mt-1 text-ink/75">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Request form */}
      <section id="request" className="scroll-mt-36 bg-white py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">Send us a request</h2>
            <p className="mt-4 max-w-md text-lg text-ink/75">We will call you to talk through your needs. To book a visit, use the Srishti app.</p>
            <div className="mt-8 inline-flex items-center gap-3 rounded-2xl bg-lilac-50 px-5 py-4 text-navy-700 ring-1 ring-lilac-200">
              <ClipboardCheck size={24} aria-hidden="true" />
              <span className="font-semibold">Requests only. No payment on this page.</span>
            </div>
          </div>
          <div className="lg:sticky lg:top-36 lg:h-fit"><NursingRequestForm minDate={minDate} /></div>
        </div>
      </section>
    </>
  );
}
