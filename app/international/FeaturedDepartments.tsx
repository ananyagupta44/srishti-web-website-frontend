"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown } from "lucide-react";
import DeptLogo from "@/components/DeptLogo";
import type { Dept } from "@/lib/data";
import { resolveDeptLogo } from "@/lib/departmentLogos";
import { useCare } from "./language";

const priority = [/gyn|obstet/i, /paediatr|pediatr/i, /ortho/i, /general medicine/i];

export default function FeaturedDepartments({ departments }: { departments: Dept[] }) {
  const { tr } = useCare();
  const picks = priority.map(pattern => departments.find(d => pattern.test(d.name))).filter(d => d !== undefined);
  const ordered = [...new Set([...picks, ...departments])];
  return (
    <section id="departments" className="scroll-mt-28 bg-[#f0f8fa] py-14 sm:py-16">
      <div className="mx-auto max-w-[1220px] px-5 sm:px-10">
        <h2 className="text-center font-display text-4xl font-medium text-[#00788a] sm:text-5xl">{tr("Featured departments")}</h2>
        <ul className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {ordered.slice(0, 4).map(d => (
            <li key={d.id}>
              <Link href={"/departments/" + d.id} className="group flex h-full flex-col items-center gap-5 rounded-2xl bg-white p-5 text-center shadow-sm ring-1 ring-navy-700/5 transition hover:shadow-lg motion-safe:hover:-translate-y-1">
                <DeptLogo id={d.id} name={d.name} src={resolveDeptLogo(d.name, d.image)} size={118} className="!rounded-full !shadow-none" />
                <h3 className="font-display text-2xl leading-tight font-medium text-navy-900">{tr(d.name)}</h3>
                <span className="mt-auto flex w-full items-center justify-center gap-2 rounded-lg bg-[#ffc345] py-3 font-semibold text-navy-900 transition-colors group-hover:bg-[#ffd477]">
                  {tr("View details")} <ArrowUpRight size={18} className="rtl:-scale-x-100" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
        {ordered.length > 4 && <details className="group mt-7 text-center">
          <summary className="inline-flex cursor-pointer items-center gap-2 font-semibold text-[#006d81]">{tr("All departments")} <ChevronDown size={18} className="group-open:rotate-180" /></summary>
          <ul className="mt-5 flex flex-wrap justify-center gap-2">
            {ordered.map(d => <li key={d.id}><Link className="block rounded-full bg-white px-4 py-2 text-navy-700 hover:underline" href={"/departments/" + d.id}>{tr(d.name)}</Link></li>)}
          </ul>
        </details>}
        {!ordered.length && <p className="text-center"><a href="#enquiry" className="font-medium text-navy-700 underline">{tr("Send an enquiry")}</a></p>}
      </div>
    </section>
  );
}
