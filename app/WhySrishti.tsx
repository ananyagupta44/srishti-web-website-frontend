import Link from "next/link";
import Reveal from "@/components/Reveal";

// Facts come from the hospital's information email
const ITEMS = [
  { n: "i", title: "Independently accredited", text: "NABH accreditation reflects defined standards for quality, patient safety, infection control, medication management and patient rights.", stat: "NABH", label: "accredited" },
  { n: "ii", title: "Everything under one roof", text: "Consultation, investigations, treatment, surgery, rehabilitation and follow-up care, with specialists working together.", stat: "100", label: "beds" },
  { n: "iii", title: "There when you need us", text: "A 24×7 emergency department, an in-house pharmacy and ambulance services, round the clock.", stat: "24×7", label: "emergency and pharmacy" },
  { n: "iv", title: "Care you can follow", text: "Digital registration and appointments, electronic records and digital reports, so your information travels with you.", stat: "Digital", label: "records and reports" },
  { n: "v", title: "Comfort and privacy", text: "Super Deluxe Rooms and Suite Rooms with professional nursing and medical care always close by.", stat: "Suite", label: "and Super Deluxe rooms" },
];

export default function WhySrishti() {
  return (
    <section className="bg-lilac-50 py-28">
      <div className="mx-auto grid max-w-7xl gap-16 px-4 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Reveal className="lg:sticky lg:top-36 lg:h-fit">
          <p className="text-xs uppercase tracking-[0.25em] text-lilac-600">Why Srishti</p>
          <h2 className="mt-5 font-display text-5xl leading-[1.05] text-navy-700 md:text-7xl">Care that is <em className="text-lilac-600">safe</em>, seen and always on.</h2>
          <p className="mt-6 max-w-sm text-ink/70">A modern multispecialty hospital in Jagatpura, Jaipur, built around clinical excellence, hospitality and technology.</p>
          <Link href="/about" className="mt-6 inline-block text-navy-700 underline underline-offset-4 hover:text-lilac-600">More about the hospital</Link>
        </Reveal>

        <ol className="border-t border-navy-700/30">
          {ITEMS.map((it, i) => (
            <li key={it.n}>
              <Reveal delay={i * 70}>
                <div className="group relative grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-5 gap-y-3 border-b border-navy-700/20 py-10 after:absolute after:-bottom-px after:left-0 after:h-px after:w-0 after:bg-lilac-500 after:transition-all after:duration-700 hover:after:w-full sm:grid-cols-[4rem_minmax(0,1fr)_9rem] sm:gap-x-8">
                  <span aria-hidden="true" className="font-display text-3xl italic text-lilac-600">{it.n}.</span>
                  <div>
                    <h3 className="font-display text-3xl text-navy-700 md:text-4xl">{it.title}</h3>
                    <p className="mt-2 max-w-xl text-ink/70">{it.text}</p>
                  </div>
                  <div className="col-start-2 sm:col-start-3 sm:text-right">
                    <p className="font-display text-5xl leading-none text-navy-700/80">{it.stat}</p>
                    <p className="mt-1 text-xs uppercase tracking-[0.18em] text-ink/55">{it.label}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}