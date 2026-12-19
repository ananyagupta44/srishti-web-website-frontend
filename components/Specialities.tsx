
"use client";

import Link from "next/link";
import { ArrowUpRight } from "@/components/icons";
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
      <span className="max-w-[125px] pr-6 text-left text-base font-semibold leading-tight text-[#454545] transition-colors duration-300 group-hover:text-navy-700 sm:max-w-[155px] sm:pr-8 sm:text-lg md:max-w-[175px] md:text-xl">
        {department.name}
      </span>

      <span className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full border border-navy-700/50 bg-white text-navy-700 transition-all duration-300 group-hover:bg-navy-700 group-hover:text-white md:right-4 md:top-4 md:h-8 md:w-8">
        <ArrowUpRight size={15} strokeWidth={1.5} />
      </span>

      <span className="absolute bottom-4 right-4 origin-bottom-right scale-[0.7] text-navy-700/80 transition-transform duration-300 group-hover:scale-[0.8] sm:scale-90 sm:group-hover:scale-100 md:bottom-5 md:right-6 md:scale-100 md:group-hover:scale-110">
        <DeptIcon name={department.name} size={48} />
      </span>
    </>
  );

  const className =
    "group relative flex h-[120px] w-[190px] shrink-0 flex-col justify-start overflow-hidden rounded-[20px] bg-lilac-50 p-4 text-left transition-all duration-300 hover:bg-lilac-300 hover:shadow-lg sm:h-[144px] sm:w-[225px] sm:rounded-[24px] sm:p-5 md:h-[164px] md:w-[255px] md:rounded-[26px] md:p-6";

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
    <section className="overflow-hidden py-12 md:py-20">
      {/* Heading */}
      <div className="mx-auto mb-8 max-w-7xl px-4 md:mb-12">
        <div className="flex items-center justify-center gap-2 md:gap-3">
          <span
            className="h-6 w-6 rounded-tl-full rounded-br-sm bg-lilac-500 sm:h-7 sm:w-7 md:h-9 md:w-9"
            aria-hidden="true"
          />
          <h2 className="font-display text-2xl font-bold text-navy-700 sm:text-3xl md:text-4xl lg:text-5xl">
            Our Specialities
          </h2>
        </div>

        <p className="mt-3 text-center text-sm text-ink/60 md:mt-4 md:text-base">
          Explore our departments and discover the care you need.
        </p>
      </div>

      {/* Continuous scrolling departments */}
      <div className="specialities-marquee relative [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
        <div className="specialities-track flex w-max">
          <div className="flex shrink-0 gap-3 pr-3 md:gap-5 md:pr-5">
            {orderedDepartments.map((department) => (
              <DepartmentCard
                key={department.id}
                department={department}
              />
            ))}
          </div>

          <div className="flex shrink-0 gap-3 pr-3 md:gap-5 md:pr-5" aria-hidden="true">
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
      <div className="mt-8 flex justify-center md:mt-12">
        <Link
          href="/departments"
          className="border-b border-lilac-500 pb-1.5 text-[11px] uppercase tracking-[0.15em] text-navy-700 transition hover:border-navy-700 hover:text-navy-800 sm:text-xs sm:tracking-[0.2em] md:pb-2"
        >
          View all specialities →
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
          animation: specialitiesScrollRight 45s linear infinite;
          will-change: transform;
        }

        .specialities-marquee:hover .specialities-track,
        .specialities-marquee:active .specialities-track,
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
