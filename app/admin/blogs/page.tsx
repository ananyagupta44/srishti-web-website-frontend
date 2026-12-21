"use client";

import ResourceManager, { type Config } from "@/components/admin/ResourceManager";
import { stamp } from "@/lib/admin";
import { ApiError } from "@/lib/api";

interface Blog {
  id: number; title: string; excerpt: string; body?: string; author: string; imageUrl: string;
  slug: string; category: string; publishedAt: string; readMinutes?: number; active: boolean;
}

function payload(v: Record<string, string>) {
  if (!v.body?.trim()) throw new ApiError(400, "Enter the full article before saving.");
  if (!/^https:\/\/[^\s/]+/i.test(v.imageUrl.trim())) throw new ApiError(400, "Enter an HTTPS image URL.");
  if (v.title.length > 120 || v.excerpt.length > 220) throw new ApiError(400, "Use up to 120 characters for the title and 220 for the excerpt.");
  if (v.readMinutes && (!Number.isInteger(+v.readMinutes) || +v.readMinutes < 1)) throw new ApiError(400, "Use whole minutes for reading time.");
  return {
    title: v.title.trim(), excerpt: v.excerpt.trim(), body: v.body.trim(), category: v.category.trim(),
    author: v.author.trim(), imageUrl: v.imageUrl.trim(), active: v.active === "true",
    publishedAt: v.publishedAt || undefined, readMinutes: v.readMinutes ? Number(v.readMinutes) : undefined,
  };
}
const path = (r: Blog) => "/blogs/" + r.id;
const cfg: Config<Blog> = {
  title: "Blogs", noun: "blog", subtitle: "Manage articles and their publication status.",
  listPath: "/blogs?activeOnly=false&size=25", idOf: r => r.id,
  // Lists omit the article body. Fetch it before editing so a summary can never replace the article.
  detailPath: r => "/blogs/" + encodeURIComponent(r.slug), loadBeforeEdit: true,
  columns: [
    { label: "Article", cell: r => r.title },
    { label: "Category", cell: r => r.category },
    { label: "Author", cell: r => r.author },
    { label: "Published", cell: r => stamp(r.publishedAt) },
  ],
  view: r => <><p>{r.excerpt}</p><p className="whitespace-pre-wrap break-words">{r.body}</p></>,
  fields: [
    { key: "title", label: "Title", required: true },
    { key: "slug", label: "URL slug (optional)", createOnly: true, hint: "Leave blank to generate from the title." },
    { key: "category", label: "Category", required: true },
    { key: "author", label: "Author", required: true },
    { key: "imageUrl", label: "Image URL (HTTPS)", required: true },
    { key: "publishedAt", label: "Publication date (optional)", placeholder: "2026-12-21T09:00:00+05:30" },
    { key: "readMinutes", label: "Reading time in minutes", type: "number" },
    { key: "excerpt", label: "Excerpt", type: "textarea", required: true },
    { key: "body", label: "Article", type: "textarea", required: true },
    { key: "active", label: "Publish article", type: "checkbox" },
  ],
  toForm: r => ({ title: r?.title ?? "", slug: "", category: r?.category ?? "", author: r?.author ?? "",
    imageUrl: r?.imageUrl ?? "", publishedAt: r?.publishedAt ?? "", readMinutes: String(r?.readMinutes ?? ""),
    excerpt: r?.excerpt ?? "", body: r?.body ?? "", active: String(r?.active ?? false) }),
  isActive: r => r.active, createPath: "/blogs", toCreate: v => ({ ...payload(v), slug: v.slug.trim() || undefined }),
  updatePath: path, toUpdate: payload, deletePath: path,
};

export default function Page() { return <ResourceManager cfg={cfg} />; }
