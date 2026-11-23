import Link from "next/link";

export default function NotFound() {
  return (
    <section className="mx-auto max-w-xl px-4 py-24 text-center">
      <h1 className="font-display text-6xl font-bold text-navy-700">Department not found</h1>
      <p className="mt-3 text-ink/70">This department may have been renamed or removed.</p>
      <Link href="/departments" className="mt-8 inline-block rounded-full bg-navy-700 px-7 py-3 font-semibold text-white hover:bg-navy-900">See all departments</Link>
    </section>
  );
}