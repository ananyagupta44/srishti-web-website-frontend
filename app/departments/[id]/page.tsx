import { SITE } from "@/lib/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Phone,
} from "@/components/icons";
import DeptIcon from "@/components/DeptIcon";
import DeptLogo from "@/components/DeptLogo";
import DoctorPortrait from "@/components/DoctorPortrait";
import Reveal from "@/components/Reveal";
import { getDepartment, getDepartments, getDoctors } from "@/lib/data";
import { resolveDeptLogo } from "@/lib/departmentLogos";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await getDepartment(id);
  return { title: d ? `${d.name} | Srishti Hospital` : "Department | Srishti Hospital" };
}

export default async function DepartmentPage({ params }: Props) {
  const { id } = await params;
  const [dept, all] = await Promise.all([getDepartment(id), getDepartments()]);
  if (!dept) notFound();

  const doctors = await getDoctors({ department: String(dept.id) });
  const others = all.filter((d) => String(d.id) !== String(dept.id)).slice(0, 8);
  const bookHref = `/appointments/new?department=${dept.id}`;
  const doctorsHref = `/doctors?department=${dept.id}`;
  const logoUrl = resolveDeptLogo(dept.name, dept.image);

  return (
    <>
      {/* Hero: blue overlay on the left sits behind the text, artwork merges into it on the right */}
      <section className="relative isolate overflow-hidden bg-navy-950 text-white min-h-[560px] md:min-h-[680px]">
        {/* Base blue */}
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-40 bg-gradient-to-br from-navy-950 via-navy-900 to-[#263f78]"
        />

        {/* Department artwork: pinned to the extreme right edge, full hero height,
            blended into the blue and faded out toward the text */}
        {logoUrl && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 -z-30 w-full md:w-[60%]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt=""
              className="absolute inset-y-0 right-0 h-full w-full max-w-none select-none object-cover object-right opacity-35 mix-blend-luminosity md:opacity-80"
              style={{
                WebkitMaskImage:
                  "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.55) 30%, black 65%)",
                maskImage:
                  "linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.55) 30%, black 65%)",
              }}
            />
          </div>
        )}

        {/* Brand-blue tint over the artwork so it sits inside the palette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-20 bg-[#163d78]/35 mix-blend-multiply"
        />

        {/* Left blue overlay behind the text, dissolving into the image */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(7,25,62,1)_0%,rgba(10,36,80,0.95)_28%,rgba(13,45,91,0.7)_46%,rgba(22,59,111,0.25)_66%,rgba(22,59,111,0)_85%)] max-md:bg-[linear-gradient(180deg,rgba(7,25,62,0.92)_0%,rgba(10,36,80,0.85)_55%,rgba(22,59,111,0.6)_100%)]"
        />

        <div className="mx-auto max-w-7xl px-4 py-10 md:py-28">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:text-white hover:underline">
              Home
            </Link>{" "}
            <span aria-hidden="true" className="mx-1.5 opacity-50">
              /
            </span>
            <Link href="/departments" className="hover:text-white hover:underline">
              Departments
            </Link>{" "}
            <span aria-hidden="true" className="mx-1.5 opacity-50">
              /
            </span>
            <span className="font-medium text-white">{dept.name}</span>
          </nav>

          <div className="mt-8 max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-lilac-200/35 bg-lilac-300/15 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-lilac-100 shadow-sm backdrop-blur-sm">
              <DeptIcon name={dept.name} size={14} />
              <span>Clinical Speciality</span>
            </div>

            <h1 className="mt-4 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl md:text-6xl">
              {dept.name}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/90 md:text-lg">
              Evidence-based diagnosis, compassionate specialist consultations, and personalized follow-up care under one roof.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href={bookHref}
                className="inline-flex items-center gap-2 rounded-full bg-lilac-500 px-7 py-3.5 font-semibold text-navy-900 shadow-lg transition hover:bg-lilac-200"
              >
                <CalendarDays size={18} aria-hidden="true" /> Book an appointment
              </Link>
              <Link
                href={doctorsHref}
                className="inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/5 px-7 py-3.5 font-semibold backdrop-blur-sm transition hover:bg-white/15"
              >
                Meet our doctors
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* About & Sticky Booking Card */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-[#f4f2ff] via-white to-[#f7f9ff] py-16 md:py-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-8 -z-10 h-80 w-80 rounded-full bg-lilac-200/55 blur-3xl" />
        <div aria-hidden="true" className="pointer-events-none absolute -left-28 bottom-0 -z-10 h-72 w-72 rounded-full bg-sky-100/80 blur-3xl" />
        <div className="mx-auto grid max-w-7xl gap-12 px-4 lg:grid-cols-[1.65fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lilac-100 to-white text-navy-700 shadow-sm ring-1 ring-lilac-300/70">
              <DeptIcon name={dept.name} size={28} />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-lilac-600">
                Department Overview
              </p>
              <h2 className="font-display text-3xl font-bold text-navy-700 md:text-4xl">
                About {dept.name}
              </h2>
            </div>
          </div>

          <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/80">
            {dept.description ||
              `Our ${dept.name} team provides comprehensive diagnosis, treatment, and long-term follow-up care. Book an appointment to consult with a specialist.`}
          </p>

          {/* Care Highlights */}
          <div className="mt-8 grid gap-4 rounded-3xl border border-lilac-200/80 bg-gradient-to-br from-white via-lilac-50/90 to-[#eef4ff] p-6 shadow-[0_14px_40px_rgba(35,55,110,0.07)] sm:grid-cols-2">
            {[
              "Personalized consultation & treatment plans",
              "In-house diagnostic & lab integration",
              "Coordinated post-procedure follow-ups",
              "24/7 emergency & inpatient escalation",
            ].map((point) => (
              <div key={point} className="flex items-start gap-2.5 text-sm font-medium text-navy-800">
                <CheckCircle2
                  size={18}
                  aria-hidden="true"
                  className="mt-0.5 shrink-0 text-lilac-600"
                />
                <span>{point}</span>
              </div>
            ))}
          </div>
        </div>

        <aside className="relative h-fit overflow-hidden rounded-[2rem] border border-lilac-200/80 bg-white p-7 shadow-[0_22px_60px_rgba(30,48,100,0.12)] lg:sticky lg:top-28">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-2 bg-gradient-to-r from-navy-700 via-lilac-500 to-sky-400" />
          <div className="flex items-center gap-3.5 border-b border-navy-700/10 pb-5">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-lilac-100 to-sky-50 p-1.5 ring-1 ring-lilac-200">
              <DeptLogo id={dept.id} name={dept.name} src={logoUrl} size={46} />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-lilac-600">
                Quick Booking
              </p>
              <h2 className="font-display text-2xl font-bold leading-tight text-navy-700">
                See a specialist
              </h2>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-ink/70">
            Choose a preferred doctor and time slot online, or let our reception team match you with the right specialist.
          </p>

          <Link
            href={bookHref}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-navy-700 py-3.5 font-semibold text-white shadow-sm transition hover:bg-navy-900"
          >
            <CalendarDays size={18} aria-hidden="true" /> Book an appointment
          </Link>

          <Link
            href={doctorsHref}
            className="mt-3 block w-full rounded-full border-2 border-navy-700/20 py-3 text-center font-semibold text-navy-700 transition hover:border-navy-700 hover:bg-navy-700 hover:text-white"
          >
            Browse department doctors
          </Link>

          <div className="mt-6 rounded-2xl bg-red-50/80 p-4 ring-1 ring-red-200/70">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-800">
              <Phone size={15} aria-hidden="true" className="text-red-700" />
              24/7 Emergency Helpline
            </p>
            <p className="mt-1 text-sm text-ink/80">
              Need urgent medical care? Call{" "}
              <a href={"tel:" + SITE.emergencyTel} className="font-bold text-red-700 underline">
                +91 93762 66605
              </a>
            </p>
          </div>
        </aside>
        </div>
      </section>

      {/* Doctors of this department */}
      <section id="doctors" className="scroll-mt-36 bg-gradient-to-br from-[#eeedff] via-[#f7f8ff] to-[#eaf3ff] py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-lilac-600">
                Medical Team
              </p>
              <h2 className="mt-1 font-display text-4xl font-bold text-navy-700 md:text-5xl">
                Our {dept.name} doctors
              </h2>
            </div>
            {doctors.length > 0 && (
              <Link
                href={doctorsHref}
                className="inline-flex items-center gap-2 font-semibold text-navy-700 underline-offset-4 hover:underline"
              >
                See all <ArrowRight size={18} aria-hidden="true" />
              </Link>
            )}
          </div>

          {doctors.length === 0 ? (
            <div className="mt-8 rounded-3xl border border-lilac-200 bg-white/85 p-8 text-lg text-ink/75 shadow-sm ring-1 ring-white">
              Doctors for this department will be listed soon.{" "}
              <Link href={bookHref} className="font-semibold text-navy-700 underline">
                Book an appointment
              </Link>{" "}
              and our team will match you with the right specialist.
            </div>
          ) : (
            <ul className="mt-12 grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.map((d, i) => (
                <li key={d.id}>
                  <Reveal delay={i * 70}>
                    <Link
                      href={`/doctors/${d.id}`}
                      className="group flex h-full flex-col rounded-3xl border border-white/90 bg-white/90 p-5 text-center shadow-[0_12px_34px_rgba(30,48,100,0.07)] ring-1 ring-lilac-200/70 transition-all duration-300 hover:-translate-y-1 hover:border-lilac-300 hover:shadow-[0_22px_48px_rgba(13,69,128,0.16)]"
                    >
                      <div className="relative mx-auto w-full max-w-[230px]">
                        <span
                          aria-hidden="true"
                          className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-t-full border border-lilac-500/70"
                        />
                        <DoctorPortrait
                          doctor={d}
                          className="relative aspect-[3/4] rounded-t-full"
                        />
                      </div>
                      <h3 className="mt-7 font-display text-2xl font-bold text-navy-700">
                        {d.name}
                      </h3>
                      {d.designation && (
                        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.16em] text-lilac-600">
                          {d.designation}
                        </p>
                      )}
                      <p className="mt-2 flex-1 text-sm text-ink/65">
                        {[
                          d.experienceYears != null ? `${d.experienceYears} yrs exp` : null,
                          d.qualification,
                        ]
                          .filter(Boolean)
                          .join("  ·  ")}
                      </p>
                      <span className="mt-5 inline-flex items-center justify-center gap-1.5 rounded-full bg-navy-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors group-hover:bg-navy-900">
                        View profile & book <ArrowRight size={14} aria-hidden="true" />
                      </span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* Other departments */}
      {others.length > 0 && (
        <section className="bg-gradient-to-b from-white to-[#f2f3ff] py-16">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="font-display text-3xl font-bold text-navy-700 md:text-4xl">
              Explore other departments
            </h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map((d) => (
                <li key={d.id}>
                  <Link
                    href={`/departments/${d.id}`}
                    className="flex items-center gap-2.5 rounded-full border border-lilac-200 bg-white/90 px-5 py-2.5 text-sm font-medium text-navy-700 shadow-sm transition hover:-translate-y-0.5 hover:border-navy-700 hover:bg-navy-700 hover:text-white hover:shadow-md"
                  >
                    <DeptLogo
                      id={d.id}
                      name={d.name}
                      src={resolveDeptLogo(d.name, d.image)}
                      size={22}
                    />
                    <span>{d.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href="/departments"
              className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-lilac-600 hover:underline"
            >
              View all departments <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}
    </>
  );
}