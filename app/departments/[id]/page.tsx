import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, CalendarDays, Phone, ShieldCheck, Stethoscope } from "@/components/icons";
import DeptIcon from "@/components/DeptIcon";
import DeptLogo from "@/components/DeptLogo";
import DoctorPortrait from "@/components/DoctorPortrait";
import Reveal from "@/components/Reveal";
import { getDepartment, getDepartments, getDoctors } from "@/lib/data";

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
  const others = all.filter(d => String(d.id) !== String(dept.id)).slice(0, 8);
  const bookHref = `/appointments/new?department=${dept.id}`;
  const doctorsHref = `/doctors?department=${dept.id}`;

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-navy-900 text-white">
        {dept.image && <div aria-hidden="true" className="absolute inset-0 -z-10 scale-110 bg-cover bg-center opacity-30 blur-sm" style={{ backgroundImage: `url(${dept.image})` }} />}
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-br from-navy-900 via-navy-900/85 to-navy-700/70" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 -z-10 h-96 w-96 rounded-full bg-lilac-500/30 blur-3xl" />

        <div className="mx-auto max-w-7xl px-4 py-14 md:py-20">
          <nav aria-label="Breadcrumb" className="text-sm text-white/70">
            <Link href="/" className="hover:underline">Home</Link> <span aria-hidden="true">/</span>{" "}
            <Link href="/departments" className="hover:underline">Departments</Link> <span aria-hidden="true">/</span>{" "}
            <span className="text-white">{dept.name}</span>
          </nav>

          <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-center md:gap-12">
            {/* Space for the department logo */}
            <DeptLogo id={dept.id} name={dept.name} size={144} />
            <div className="min-w-0">
              <h1 className="font-display text-5xl font-bold leading-[0.95] md:text-7xl">{dept.name}</h1>
              <p className="mt-5 max-w-xl text-lg text-white/80">Specialist care with a team that stays with you at every step.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href={bookHref} className="inline-flex items-center gap-2 rounded-full bg-lilac-500 px-7 py-3 font-semibold text-navy-900 transition hover:bg-lilac-200"><CalendarDays size={18} aria-hidden="true" /> Book an appointment</Link>
                <Link href={doctorsHref} className="rounded-full border border-white/50 px-7 py-3 font-semibold transition hover:bg-white/10">Meet our doctors</Link>
              </div>
            </div>
          </div>

          <ul className="mt-10 flex flex-wrap gap-3 text-sm font-semibold">
            <li className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur"><Stethoscope size={16} aria-hidden="true" />{doctors.length} {doctors.length === 1 ? "doctor" : "doctors"}</li>
            <li className="flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur"><ShieldCheck size={16} aria-hidden="true" />NABH-accredited hospital</li>
          </ul>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto grid max-w-7xl gap-12 px-4 py-16 lg:grid-cols-[1.6fr_1fr]">
        <div>
          {dept.image && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dept.image} alt={`${dept.name} department`} className="mb-8 aspect-[16/9] w-full rounded-3xl object-cover shadow-xl" />
          )}
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-lilac-50 text-navy-700"><DeptIcon name={dept.name} size={28} /></span>
            <h2 className="font-display text-4xl font-bold text-navy-700">About {dept.name}</h2>
          </div>
          <p className="mt-5 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/80">
            {dept.description || `Our ${dept.name} team provides diagnosis, treatment and follow-up care. Book an appointment to speak with a specialist.`}
          </p>
        </div>

        <aside className="h-fit rounded-3xl bg-lilac-50 p-7 ring-1 ring-navy-700/10 lg:sticky lg:top-28">
          <h2 className="font-display text-3xl font-bold text-navy-700">Need to see a specialist?</h2>
          <p className="mt-2 text-ink/70">Request a time and our reception team will confirm your slot.</p>
          <Link href={bookHref} className="mt-5 block rounded-full bg-navy-700 py-3 text-center font-semibold text-white hover:bg-navy-900">Book an appointment</Link>
          <Link href={doctorsHref} className="mt-3 block rounded-full border-2 border-navy-700 py-3 text-center font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Find a doctor</Link>
          <p className="mt-6 flex items-center gap-2 text-sm text-ink/70"><Phone size={16} aria-hidden="true" className="text-red-700" />In an emergency, call <a href="tel:+910000000000" className="font-semibold text-red-700 underline">+91 00000 00000</a></p>
        </aside>
      </section>

      {/* Doctors of this department */}
      <section id="doctors" className="scroll-mt-36 bg-lilac-50 py-16 md:py-20">
        <div className="mx-auto max-w-7xl px-4">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-4xl font-bold text-navy-700 md:text-6xl">Our {dept.name} doctors</h2>
            {doctors.length > 0 && <Link href={doctorsHref} className="inline-flex items-center gap-2 font-semibold text-navy-700 underline-offset-4 hover:underline">See all <ArrowRight size={18} aria-hidden="true" /></Link>}
          </div>

          {doctors.length === 0 ? (
            <p className="mt-8 rounded-2xl bg-white p-8 text-lg text-ink/75 ring-1 ring-navy-700/10">
              Doctors for this department will be listed soon. <Link href={bookHref} className="font-semibold text-navy-700 underline">Book an appointment</Link> and our team will match you with the right specialist.
            </p>
          ) : (
            <ul className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
              {doctors.map((d, i) => (
                <li key={d.id}>
                  <Reveal delay={i * 70}>
                    <Link href={`/doctors/${d.id}`} className="group block text-center">
                      <div className="relative mx-auto w-full max-w-[270px]">
                        <span aria-hidden="true" className="absolute inset-0 translate-x-3 translate-y-3 rounded-t-full border border-lilac-500/70" />
                        <DoctorPortrait doctor={d} className="relative aspect-[3/4] rounded-t-full transition-shadow duration-500 group-hover:shadow-[0_24px_44px_rgba(13,69,128,0.28)]" />
                      </div>
                      <h3 className="mt-9 font-display text-3xl text-navy-700">{d.name}</h3>
                      {d.designation && <p className="mt-1 text-xs uppercase tracking-[0.18em] text-lilac-600">{d.designation}</p>}
                      <p className="mt-2 text-sm text-ink/65">
                        {[d.experienceYears != null ? `${d.experienceYears} years` : null, d.qualification].filter(Boolean).join("  ·  ")}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 rounded-full bg-navy-700 px-5 py-2 text-sm font-semibold text-white transition-colors group-hover:bg-navy-900">View profile and book <ArrowRight size={14} aria-hidden="true" /></span>
                    </Link>
                  </Reveal>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {others.length > 0 && (
        <section className="bg-white py-14">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="font-display text-4xl font-bold text-navy-700">Other departments</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map(d => (
                <li key={d.id}>
                  <Link href={`/departments/${d.id}`} className="flex items-center gap-2 rounded-full bg-lilac-50 px-5 py-2.5 text-sm font-medium text-navy-700 shadow-sm transition-shadow hover:shadow-[0_8px_24px_rgba(13,69,128,0.25)]">
                    <DeptIcon name={d.name} size={18} /> {d.name}
                  </Link>
                </li>
              ))}
            </ul>
            <Link href="/departments" className="mt-6 inline-block text-sm font-semibold text-lilac-600 hover:underline">View all departments</Link>
          </div>
        </section>
      )}
    </>
  );
}
