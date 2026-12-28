import { Mail } from "lucide-react";
import { SITE } from "@/lib/site";

export default function HospitalEmail({ className = "", icon = true }: { className?: string; icon?: boolean }) {
  return (
    <a href={"mailto:" + SITE.email}
      className={`inline-flex max-w-full items-center gap-2 underline-offset-4 hover:underline ${className}`}>
      {icon && <Mail size={17} className="shrink-0" aria-hidden />}
      <bdi dir="ltr" className="[overflow-wrap:anywhere]">{SITE.email}</bdi>
    </a>
  );
}
