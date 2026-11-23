import type { Metadata } from "next";
import FaqList from "./FaqList";
import { getFaqs } from "@/lib/data";

export const metadata: Metadata = { title: "FAQs | Srishti Hospital" };

export default async function FaqPage() {
  return <FaqList faqs={await getFaqs()} />;
}