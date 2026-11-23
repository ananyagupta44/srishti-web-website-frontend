/* eslint-disable @typescript-eslint/no-explicit-any */

"use client";
import ResourceManager, { type Config } from "@/components/admin/ResourceManager";

interface Faq { id: number; question: string; answer: string; category?: string; active: boolean }

const cfg: Config<Faq> = {
  title: "FAQs", subtitle: "Questions shown on the FAQ page and the home page.", noun: "question",
  listPath: "/faqs/admin?size=200", idOf: r => r.id,
  normalise: (r: any) => ({ ...r, id: r.faqId ?? r.id }),
  columns: [{ label: "Question", cell: r => r.question, className: "max-w-md" }, { label: "Topic", cell: r => r.category || "—" }],
  fields: [
    { key: "question", label: "Question", required: true },
    { key: "category", label: "Topic", placeholder: "Appointments, Reports, Hospital…" },
    { key: "answer", label: "Answer", type: "textarea", required: true },
  ],
  toForm: r => ({ question: r?.question ?? "", category: r?.category ?? "", answer: r?.answer ?? "" }),
  createPath: "/faqs", toCreate: v => ({ question: v.question.trim(), answer: v.answer.trim(), category: v.category.trim() || "General", active: true }),
  updatePath: r => `/faqs/${r.id}`, updateMethod: "PATCH", toUpdate: v => ({ question: v.question.trim(), answer: v.answer.trim(), category: v.category.trim() || "General" }),
  deletePath: r => `/faqs/${r.id}`,
  isActive: r => r.active, toggle: (r, a) => ({ path: `/faqs/${r.id}/${a ? "activate" : "deactivate"}`, method: "PATCH" }),
};

export default function Page() { return <ResourceManager cfg={cfg} />; }