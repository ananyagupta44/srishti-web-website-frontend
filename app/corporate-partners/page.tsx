import type { Metadata } from "next";
import CorporatePartners from "@/components/CorporatePartners";

export const metadata: Metadata = {
  title: "Corporate partners | Srishti Hospital",
  description: "Explore our corporate partners and talk to Srishti Hospital in Jaipur about healthcare for your employees.",
};

export default function CorporatePartnersPage() {
  return <CorporatePartners />;
}
