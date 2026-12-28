import type { Metadata } from "next";
import { connection } from "next/server";
import InternationalCare from "./InternationalCare";
import { CareLanguage } from "./language";
import { getDepartments } from "@/lib/data";
import { storyIndex } from "@/lib/content";
import { nextDates } from "@/lib/slots";

export const instant = false;

export const metadata: Metadata = {
  title: "International patients | Srishti Hospital",
  description: "Planning treatment in Jaipur? Send an enquiry to Srishti Hospital.",
};

export default async function InternationalPage() {
  await connection();
  const [departments, { stories, sample }] = await Promise.all([getDepartments(), storyIndex()]);
  const minDate = nextDates(1)[0];

  return (
    <CareLanguage>
      <InternationalCare departments={departments} minDate={minDate} stories={stories} sample={sample} />
    </CareLanguage>
  );
}
