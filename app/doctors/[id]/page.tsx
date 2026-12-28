import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Award, Briefcase, CalendarDays, CircleCheck, Languages, MapPin, Phone, ExternalLink, FileText, GraduationCap, Play } from "lucide-react";
import DoctorPortrait from "@/components/DoctorPortrait";
import { SITE } from "@/lib/site";
import DoctorBooking from "@/components/DoctorBooking";
import DoctorAccordion, { type Section } from "@/components/DoctorAccordion";
import { getDoctor } from "@/lib/data";

export const instant = false;

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const d = await getDoctor(id);
  return { title: d ? `${d.name} | Srishti Hospital` : "Doctor | Srishti Hospital" };
}

export default async function DoctorPage({ params }: Props) {
  const { id } = await params;
  const d = await getDoctor(id);
  if (!d) notFound();

  const specialties = d.specializations?.flatMap(value => value.split(",").map(item => item.trim()).filter(Boolean)) ?? [];
  const facts = [
    { icon: GraduationCap, label: "Qualifications", value: d.qualification },
    { icon: Briefcase, label: "Experience", value: d.experienceYears == null ? "" : d.experienceYears + " years" },
    { icon: Languages, label: "Languages", value: d.languages?.join(", ") },
    { icon: CalendarDays, label: "Consultation days", value: d.availableDays?.join(", ") },
  ].filter(fact => fact.value);

  const linkCls = "flex items-start gap-3 rounded-xl p-3 text-ink/85 hover:bg-lilac-50";
  const sections = [
    specialties.length > 1 && {
      id: "spec", title: "Specialisation and expertise",
      content: (
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {specialties.map(s => (
            <li key={s} className="flex items-start gap-3 text-ink/85">
              <CircleCheck size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-lilac-600" aria-hidden="true" />{s}
            </li>
          ))}
        </ul>
      ),
    },
    d.milestones?.length && {
      id: "milestones", title: "Milestones achieved",
      content: (
        <ul className="space-y-4">
          {d.milestones.map(m => (
            <li key={m} className="flex items-start gap-3 text-ink/85">
              <Award size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-lilac-600" aria-hidden="true" />{m}
            </li>
          ))}
        </ul>
      ),
    },
    d.articles?.length && {
      id: "articles", title: "Articles",
      content: (
        <ul>
          {d.articles.map(a => {
            const inner = (
              <>
                <FileText size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-lilac-600" aria-hidden="true" />
                <span>{a.title}{a.source && <span className="block text-sm text-ink/60">{a.source}</span>}</span>
                {a.url && <ExternalLink size={16} className="ml-auto mt-1 shrink-0 text-ink/40" aria-hidden="true" />}
              </>
            );
            return <li key={a.title}>{a.url
              ? <a href={a.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{inner}</a>
              : <div className="flex items-start gap-3 p-3 text-ink/85">{inner}</div>}</li>;
          })}
        </ul>
      ),
    },
    d.media?.length && {
      id: "media", title: "Media",
      content: (
        <ul>
          {d.media.map(m => {
            const inner = (
              <>
                <Play size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-lilac-600" aria-hidden="true" />
                <span>{m.title}</span>
              </>
            );
            return <li key={m.title}>{m.url
              ? <a href={m.url} target="_blank" rel="noopener noreferrer" className={linkCls}>{inner}</a>
              : <div className="flex items-start gap-3 p-3 text-ink/85">{inner}</div>}</li>;
          })}
        </ul>
      ),
    },
  ].filter(Boolean) as Section[];

  return (
    <div className="bg-[#f6f9fc] pb-16">
      <div className="mx-auto max-w-7xl px-4 lg:px-7 md:max-[1380px]:pr-20">
        <Link href="/doctors" className="my-6 inline-flex items-center gap-2 text-sm font-medium text-navy-700 hover:underline">
          <ArrowLeft size={17} aria-hidden /> All doctors
        </Link>
        <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_minmax(340px,36%)]">
          <article className="min-w-0 space-y-6">
            <header className="overflow-hidden rounded-[2rem] bg-white shadow-sm ring-1 ring-navy-900/10">
              <div className="relative isolate grid items-end bg-linear-to-br from-[#d9f1fa] via-[#e6edff] to-lilac-50 sm:grid-cols-[38%_1fr]">
                <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
                  <span className="absolute -bottom-40 -left-20 size-[26rem] rounded-full border-[50px] border-white/40" />
                  <span className="absolute -top-32 right-0 size-60 rounded-full border border-white/80" />
                </div>
                <DoctorPortrait doctor={d} className="mx-auto mt-5 aspect-[4/5] w-44 rounded-t-full sm:w-full sm:max-w-[300px] sm:self-end" />
                <div className="self-center px-6 py-7 text-center sm:text-start lg:px-7 lg:py-12">
                  {d.departmentName && <p className="text-xs font-semibold uppercase tracking-[.13em] text-navy-700">{d.departmentName}</p>}
                  <h1 className="mt-3 font-display text-4xl font-medium leading-[1.08] text-navy-900 md:text-5xl xl:text-[3.45rem]">{d.name}</h1>
                  {d.designation && <p className="mt-4 text-lg text-ink/75">{d.designation.replace(/,\s*/g, ", ")}</p>}
                </div>
              </div>
              {facts.length > 0 && <dl className="grid gap-5 p-6 sm:grid-cols-[1.5fr_1fr] sm:p-8">
                {facts.map(({ icon: Icon, label, value }) => <div key={label} className="flex gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-lilac-50 text-navy-700"><Icon size={21} aria-hidden /></span>
                  <div><dt className="text-sm text-ink/65">{label}</dt><dd className="mt-1 font-medium text-navy-900">{value}</dd></div>
                </div>)}
              </dl>}
            </header>
            {(d.about || d.highlights?.length) && <section className="rounded-3xl bg-white p-6 ring-1 ring-navy-700/10 sm:p-8">
              <h2 className="font-display text-3xl text-navy-900">About {d.name}</h2>
              {d.about && <p className="mt-4 whitespace-pre-line leading-relaxed text-ink/80">{d.about}</p>}
              {d.highlights?.map(h => <p key={h} className="mt-3 flex gap-2"><CircleCheck className="mt-1 shrink-0 text-navy-700" size={16} />{h}</p>)}
            </section>}
            {sections.length > 0 && <DoctorAccordion sections={sections} />}
          </article>
          <aside className="min-w-0 space-y-6 lg:sticky lg:top-36">
            <DoctorBooking doctorId={d.id} userId={d.userId} departmentId={d.departmentId} />
            <section className="rounded-2xl border border-navy-700/10 bg-white p-6">
              <h2 className="flex items-center gap-2 font-display text-xl font-medium text-navy-900"><MapPin size={20} /> Srishti Hospital, Jaipur</h2>
              <p className="mt-2 text-sm leading-relaxed text-ink/70">{SITE.address}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm font-medium text-navy-700">
                <a href={SITE.mapsUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">Get directions</a>
                <a href={"tel:" + SITE.contactTel} className="inline-flex items-center gap-2 hover:underline"><Phone size={16} /> {SITE.contactNumber}</a>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}
