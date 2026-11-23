import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, Award, Briefcase, CalendarClock, CircleCheck, ExternalLink, FileText, GraduationCap, Play } from "lucide-react";
import DoctorAvatar from "@/components/DoctorAvatar";
import DoctorBooking from "@/components/DoctorBooking";
import DoctorAccordion, { type Section } from "@/components/DoctorAccordion";
import { getDoctor} from "@/lib/data";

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

  const highlights = d.highlights?.length ? d.highlights : [
    d.experienceYears != null && `${d.experienceYears}+ years of clinical experience`,
    d.qualification,
    d.departmentName && `Part of our ${d.departmentName} department`,
  ].filter(Boolean) as string[];

  const linkCls = "flex items-start gap-3 rounded-xl p-3 text-ink/85 hover:bg-lilac-50";
  const sections = [
    d.specializations?.length && {
      id: "spec", title: "Specialisation and expertise",
      content: (
        <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
          {d.specializations.map(s => (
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
    <>
      {/* Header band */}
      <section className="bg-lilac-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 pt-8 lg:grid-cols-[1fr_440px] lg:items-start">
          <div className="pb-10 lg:pb-16">
            <Link href="/doctors" aria-label="Back to all doctors" className="inline-flex rounded-full p-2 text-navy-700 hover:bg-white">
              <ArrowLeft size={26} strokeWidth={2} aria-hidden="true" />
            </Link>

            <div className="mt-2 flex flex-col gap-8 sm:flex-row sm:items-center">
              <div className="relative h-[220px] w-[220px] shrink-0">
                <span aria-hidden="true" className="absolute inset-0 rounded-full border border-dashed border-navy-700/30" />
                <span aria-hidden="true" className="absolute inset-3 rounded-full bg-lilac-500" />
                <div className="absolute inset-0 flex items-center justify-center"><DoctorAvatar name={d.name} image={d.image} size={170} /></div>
              </div>

              <div className="min-w-0">
                <h1 className="font-display text-5xl font-bold leading-none text-navy-700 md:text-6xl">{d.name}</h1>
                {d.designation && <p className="mt-3 text-xl text-ink/80">{d.designation}</p>}
                {d.qualification && (
                  <p className="mt-3 flex items-start gap-2 text-ink/80">
                    <GraduationCap size={20} strokeWidth={1.7} className="mt-0.5 shrink-0 text-lilac-600" aria-hidden="true" />{d.qualification}
                  </p>
                )}
                {d.experienceYears != null && (
                  <p className="mt-2 flex items-center gap-2 text-ink/80">
                    <Briefcase size={20} strokeWidth={1.7} className="shrink-0 text-lilac-600" aria-hidden="true" />Experience: {d.experienceYears}+ years
                  </p>
                )}

              </div>
            </div>
          </div>

          <div className="relative z-10 pb-8 lg:-mb-44 lg:pb-0 lg:pt-4">
            <DoctorBooking doctorId={d.id} userId={d.userId} departmentId={d.departmentId} />
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-14 lg:grid-cols-[1fr_440px]">
        <div>
          <h2 className="font-display text-4xl font-bold text-navy-700">About {d.name}</h2>
          {highlights.length > 0 && (
            <ul className="mt-6 grid divide-y divide-navy-700/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {highlights.slice(0, 3).map(h => (
                <li key={h} className="py-3 font-semibold text-navy-700 sm:px-5 sm:first:pl-0">{h}</li>
              ))}
            </ul>
          )}
          <p className="mt-6 max-w-2xl whitespace-pre-line text-lg leading-relaxed text-ink/80">
            {d.about || `${d.name} sees patients by appointment. Choose a slot and our reception team will confirm it.`}
          </p>
        </div>
      </section>

      {/* Collapsible sections */}
      {sections.length > 0 && (
        <section className="bg-lilac-50 py-12">
          <div className="mx-auto max-w-7xl px-4"><DoctorAccordion sections={sections} /></div>
        </section>
      )}
    </>
  );
}