import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Clock, Globe, MapPin, Phone } from "lucide-react";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us | Srishti Hospital, Jaipur" };

export default function ContactPage() {
  return (
    <div className="bg-lilac-50 pb-20">
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        <Image src="/about/building.jpg" alt="" fill priority sizes="100vw" className="-z-20 object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-navy-900 via-navy-900/90 to-navy-900/20" />
        <div className="mx-auto max-w-7xl px-5 pt-20 pb-32 md:pt-28 md:pb-40">
          <p className="flex items-center gap-2 text-sm font-semibold tracking-widest text-lilac-200 uppercase"><MapPin size={18} /> Jagatpura, Jaipur</p>
          <h1 className="mt-5 font-display text-6xl font-bold md:text-8xl">Contact us</h1>
          <p className="mt-5 max-w-md text-lg text-white/90">Call Srishti Hospital for appointments, help finding a specialist or directions to the hospital.</p>
          <a href={"tel:" + SITE.contactTel} className="mt-8 inline-flex items-center gap-4 rounded-full bg-white px-6 py-3 font-display text-3xl font-semibold text-navy-900 transition hover:bg-lilac-200">
            <Phone size={24} /> {SITE.contactNumber}
          </a>
        </div>
      </section>
      <div className="relative mx-auto -mt-14 grid max-w-7xl gap-5 px-5 md:grid-cols-3">
        <section className="rounded-3xl bg-white p-7 shadow-sm">
          <MapPin className="text-lilac-600" size={30} />
          <h2 className="mt-4 font-display text-3xl font-semibold text-navy-700">Visit us</h2>
          <address className="mt-3 leading-relaxed text-ink/80 not-italic">{SITE.address}</address>
          <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 font-semibold text-navy-700 hover:underline">Get directions <ArrowUpRight size={17} /></a>
        </section>
        <section className="rounded-3xl bg-white p-7 shadow-sm">
          <Clock className="text-lilac-600" size={30} />
          <h2 className="mt-4 font-display text-3xl font-semibold text-navy-700">Hospital hours</h2>
          <p className="mt-3 leading-relaxed text-ink/80">Outpatient consultations<br />Monday to Saturday, 10 am to 4 pm</p>
          <Link href="/about#emergency" className="mt-5 inline-block font-semibold text-navy-700 hover:underline">24-hour emergency services</Link>
        </section>
        <section className="rounded-3xl bg-white p-7 shadow-sm">
          <CalendarDays className="text-lilac-600" size={30} />
          <h2 className="mt-4 font-display text-3xl font-semibold text-navy-700">Plan your care</h2>
          <div className="mt-3 grid gap-3 font-semibold text-navy-700">
            <Link className="hover:underline" href="/appointments/new">Book an appointment</Link>
            <Link className="hover:underline" href="/doctors">Find a doctor</Link>
            <Link className="inline-flex items-center gap-2 hover:underline" href="/international#enquiry"><Globe size={17} /> International enquiries</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
