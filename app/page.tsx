import HeroCarousel from "@/components/HeroCarousel";
import QuickPanel from "@/components/QuickPanel";
import Specialities from "@/components/Specialities";
import Services from "@/components/Services";
import Awards from "@/components/Awards";
import WhySrishti from "./WhySrishti";
import DoctorsShowcase from "./DoctorsShowcase";
import FaqTeaser from "./FaqTeaser";
import EmergencyBand from "./EmergencyBand";
import { getDepartments, getDoctors, getFaqs } from "@/lib/data";

export default async function Home() {
  const [departments, doctors, faqs] = await Promise.all([getDepartments(), getDoctors(), getFaqs()]);

  return (
    <>
      <HeroCarousel />
      <QuickPanel departments={departments} />
      <Specialities departments={departments} />
      <Services />
      <WhySrishti />
      <DoctorsShowcase doctors={doctors} />
      <Awards />
      <FaqTeaser faqs={faqs} />
      <EmergencyBand />
    </>
  );
}