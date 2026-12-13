"use client";
import { useMemo, useState } from "react";
import BlogCard from "@/components/BlogCard";
import type { Blog } from "@/lib/content";

export default function BlogExplorer({ blogs }: { blogs: Blog[] }) {
  const categories = useMemo(() => ["All", ...Array.from(new Set(blogs.map(b => b.category)))], [blogs]);
  const [cat, setCat] = useState("All");
  const shown = cat === "All" ? blogs : blogs.filter(b => b.category === cat);

  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by topic">
        {categories.map(c => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
            className={`rounded-full border px-4 py-2 text-sm font-semibold transition-colors ${cat === c ? "border-navy-700 bg-navy-700 text-white" : "border-navy-700/25 text-navy-700 hover:border-navy-700"}`}>{c}</button>
        ))}
      </div>
      <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map(b => <li key={b.slug} className="flex"><BlogCard blog={b} className="w-full" /></li>)}
      </ul>
    </div>
  );
}
