"use client";

import { useState } from "react";
import Link from "next/link";
import { ClipboardPlus, MessagesSquare, Plane, Stethoscope, FileCheck2, HeartHandshake, Plus } from "lucide-react";
import { useCare } from "./language";
import ServiceLink from "./ServiceLink";
import JourneyArt from "./JourneyArt";
import "./Journey.css";

const steps = [
  {
    icon: ClipboardPlus, title: "Send your enquiry",
    text: "Tell us what you need, where you are and when you hope to travel.",
    you: "Fill in the short enquiry form.", we: "Receive it and pass it to the right team.",
    action: "Treatment enquiry", kind: "TREATMENT",
  },
  {
    icon: MessagesSquare, title: "Plan your visit",
    text: "We reply to your questions by email or phone.", more: "Agree a date, then book your consultation with the doctor.",
    you: "Choose a date that suits you.", we: "Book your consultation with the doctor.",
    action: "Plan an appointment", kind: "APPOINTMENT",
  },
  {
    icon: Plane, title: "Travel to Jaipur",
    text: "Make your way to Srishti Hospital. Our helpline can guide you.",
    you: "Arrange your travel.", we: "Guide you by helpline and directions.",
    action: "Airport distances & times", href: "#airports",
  },
  {
    icon: Stethoscope, title: "Consultation and care",
    text: "Meet your doctor, get tests and treatment at Srishti.",
    you: "Meet your doctor and share your history.", we: "Run tests and begin treatment as advised.",
    action: "Find a doctor", href: "/doctors",
  },
  {
    icon: FileCheck2, title: "Preparing for discharge",
    text: "Before leaving the hospital, review your reports and next steps with your care team.",
    you: "Ask about your return trip and follow-up date.", we: "Explain the discharge plan and answer your questions.",
    action: "Contact us", kind: "CONTACT",
  },
  {
    icon: HeartHandshake, title: "Recovery and follow-up",
    text: "Your appointments and reports stay in your online account.",
    you: "Check reports and book follow-ups online.", we: "Keep your records safe in your account.",
    action: "My reports", href: "/dashboard/documents",
  },
];

export default function Journey() {
  const { tr } = useCare();
  const [expanded, setExpanded] = useState<number[]>([]);
  return (
    <section id="journey" className="scroll-mt-24 bg-white px-4 py-16 sm:px-10">
      <h2 className="text-center font-display text-4xl font-medium text-[#00788a] sm:text-5xl">{tr("Your treatment journey")}</h2>
      <p className="mx-auto mt-4 max-w-xl text-center text-ink/70">{tr("Six stops from your first message to follow-up care. Pick a stop to see what happens.")}</p>
      <ol className="journey-timeline">
        {steps.map(({ icon: Icon, ...step }, i) => {
          const open = expanded.includes(i);
          const toggle = () => setExpanded(current => current.includes(i) ? current.filter(n => n !== i) : [...current, i]);
          const panel = "journey-details-" + i;
          return (
            <li key={step.title} className="journey-step" data-open={open}>
              <div className="journey-art"><JourneyArt step={i} /></div>
              <button type="button" className="journey-marker" aria-label={tr(step.title)}
                aria-expanded={open} aria-controls={panel} onClick={toggle}>
                <Icon aria-hidden strokeWidth={1.7} />
              </button>
              <div className="journey-copy">
                <h3 className="font-display text-2xl leading-tight font-medium sm:text-[1.75rem]">
                  <button type="button" aria-controls={panel} aria-expanded={open} onClick={toggle} className="flex w-full items-center gap-3 text-start">
                    <span>{i + 1}. {tr(step.title)}</span>
                    <Plus size={19} className="shrink-0 rounded-full border transition-transform" aria-hidden />
                  </button>
                </h3>
                <p className="mt-3 leading-relaxed text-ink/75 sm:text-lg">{tr(step.text)} {step.more && tr(step.more)}</p>
                <div id={panel} hidden={!open} className="journey-detail">
                  <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
                    <dt className="font-semibold">{tr("You")}</dt><dd>{tr(step.you)}</dd>
                    <dt className="font-semibold">{tr("We")}</dt><dd>{tr(step.we)}</dd>
                  </dl>
                </div>
                {step.href !== undefined ? <Link href={step.href} className="journey-action">{tr(step.action)}</Link> :
                  <ServiceLink kind={step.kind} className="journey-action">{tr(step.action)}</ServiceLink>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
