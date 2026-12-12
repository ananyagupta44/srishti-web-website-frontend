
"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import DeptIcon from "./DeptIcon";
import type { Dept } from "@/lib/data";

function DepartmentCard({
  department,
  duplicate = false,
}: {
  department: Dept;
  duplicate?: boolean;
}) {
  const content = (
    <>
      <span className="max-w-[175px] pr-8 text-left text-xl font-semibold leading-tight text-[#454545] transition-colors duration-300 group-hover:text-navy-700">
        {department.name}
      </span>

      <span className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full border border-navy-700/50 bg-white text-navy-700 transition-all duration-300 group-hover:bg-navy-700 group-hover:text-white">
        <ArrowUpRight size={17} strokeWidth={1.5} />
      </span>

      <span className="absolute bottom-5 right-6 text-navy-700/80 transition-transform duration-300 group-hover:scale-110">
        <DeptIcon name={department.name} size={48} />
      </span>
    </>
  );

  const className =
    "group relative flex h-[164px] w-[255px] shrink-0 flex-col justify-start overflow-hidden rounded-[26px] bg-lilac-50 p-6 text-left transition-all duration-300 hover:bg-lilac-300 hover:shadow-lg";

  if (duplicate) {
    return (
      <div className={className} aria-hidden="true">
        {content}
      </div>
    );
  }

  return (
    <Link
      href={`/departments/${department.id}`}
      className={className}
      aria-label={`Explore ${department.name}`}
    >
      {content}
    </Link>
  );
}

export default function Specialities({
  departments,
}: {
  departments: Dept[];
}) {
  const orderedDepartments = [...departments].sort((a, b) => {
    const aIsGynae = /gyn/i.test(a.name);
    const bIsGynae = /gyn/i.test(b.name);
    return Number(bIsGynae) - Number(aIsGynae);
  });

  if (!orderedDepartments.length) return null;

  return (
    <section className="overflow-hidden py-20">
      {/* Heading */}
      <div className="mx-auto mb-12 max-w-7xl px-4">
        <div className="flex items-center justify-center gap-3">
          <span
            className="h-9 w-9 rounded-tl-full rounded-br-sm bg-lilac-500"
            aria-hidden="true"
          />
          <h2 className="font-display text-4xl font-bold text-navy-700 md:text-5xl">
            Our Specialities
          </h2>
        </div>

        <p className="mt-4 text-center text-base text-ink/60">
          Explore our departments and discover the care you need.
        </p>
      </div>

      {/* Continuous scrolling departments */}
      <div className="specialities-marquee relative">
        <div className="specialities-track flex w-max">
          <div className="flex shrink-0 gap-5 pr-5">
            {orderedDepartments.map((department) => (
              <DepartmentCard
                key={department.id}
                department={department}
              />
            ))}
          </div>

          <div className="flex shrink-0 gap-5 pr-5" aria-hidden="true">
            {orderedDepartments.map((department) => (
              <DepartmentCard
                key={`duplicate-${department.id}`}
                department={department}
                duplicate
              />
            ))}
          </div>
        </div>
      </div>

      {/* View all services */}
      <div className="mt-12 flex justify-center">
        <Link
          href="/departments"
          className="border-b border-lilac-500 pb-2 text-xs uppercase tracking-[0.2em] text-navy-700 transition hover:border-navy-700 hover:text-navy-800"
        >
          View all services →
        </Link>
      </div>

      <style jsx global>{`
        @keyframes specialitiesScrollRight {
          from {
            transform: translateX(-50%);
          }
          to {
            transform: translateX(0);
          }
        }

        .specialities-track {
          animation: specialitiesScrollRight 40s linear infinite;
          will-change: transform;
        }

        .specialities-marquee:hover .specialities-track,
        .specialities-marquee:focus-within .specialities-track {
          animation-play-state: paused;
        }

        @media (prefers-reduced-motion: reduce) {
          .specialities-track {
            animation: none;
          }

          .specialities-marquee {
            overflow-x: auto;
          }
        }
      `}</style>
    </section>
  );
}
