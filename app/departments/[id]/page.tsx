import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import PageBanner from "@/components/PageBanner";
import DeptIcon from "@/components/DeptIcon";
import { getDepartment, getDepartments } from "@/lib/data";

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

  const others = all.filter(d => String(d.id) !== String(dept.id)).slice(0, 8);

  return (
    <>
      <PageBanner
        title={dept.name}
        subtitle="Specialist care with a team that stays with you at every step."
        crumbs={[{ label: "Home", href: "/" }, { label: "Departments", href: "/departments" }, { label: dept.name }]}
      >
        <div className="flex flex-wrap gap-3">
          <Link href={`/appointments/new?department=${dept.id}`} className="rounded-full bg-lilac-500 px-7 py-3 font-semibold text-navy-900 transition hover:bg-lilac-200">Book an appointment</Link>
          <Link href={`/doctors?department=${dept.id}`} className="rounded-full border border-white/50 px-7 py-3 font-semibold transition hover:bg-white/10">Meet our doctors</Link>
        </div>
      </PageBanner>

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
          <Link href={`/appointments/new?department=${dept.id}`} className="mt-5 block rounded-full bg-navy-700 py-3 text-center font-semibold text-white hover:bg-navy-900">Book an appointment</Link>
          <Link href={`/doctors?department=${dept.id}`} className="mt-3 block rounded-full border-2 border-navy-700 py-3 text-center font-semibold text-navy-700 hover:bg-navy-700 hover:text-white">Find a doctor</Link>
          <p className="mt-6 text-sm text-ink/70">In an emergency, call <a href="tel:+910000000000" className="font-semibold text-red-700 underline">+91 00000 00000</a></p>
        </aside>
      </section>

      {others.length > 0 && (
        <section className="bg-lilac-50 py-14">
          <div className="mx-auto max-w-7xl px-4">
            <h2 className="font-display text-4xl font-bold text-navy-700">Other departments</h2>
            <ul className="mt-6 flex flex-wrap gap-3">
              {others.map(d => (
                <li key={d.id}>
                  <Link href={`/departments/${d.id}`} className="flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-navy-700 shadow-sm transition-shadow hover:shadow-[0_8px_24px_rgba(13,69,128,0.25)]">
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