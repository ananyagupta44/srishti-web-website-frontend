import HeroCarousel from "@/components/HeroCarousel";
import QuickPanel from "@/components/QuickPanel";
import Specialities from "@/components/Specialities";
import Services from "@/components/Services";
import Awards from "@/components/Awards";
import HospitalAtAGlance from "../components/HospitalAtAGlance";
import WhySrishti from "../components/WhySrishti";
import DoctorsShowcase from "../components/DoctorsShowcase";
import FaqTeaser from "../components/FaqTeaser";
import EmergencyBand from "../components/EmergencyBand";
import { getDepartments, getDoctors, getFaqs } from "@/lib/data";

export default async function Home() {
  const [departments, doctors, faqs] = await Promise.all([
    getDepartments(),
    getDoctors(),
    getFaqs(),
  ]);

  return (
    <>
      <HeroCarousel />
      <QuickPanel departments={departments} />
      <HospitalAtAGlance
        departmentCount={departments.length}
        doctorCount={doctors.length}
      />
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