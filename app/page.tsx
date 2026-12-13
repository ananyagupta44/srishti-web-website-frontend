import HeroCarousel from "@/components/HeroCarousel";
import QuickPanel from "@/components/QuickPanel";
import Specialities from "@/components/Specialities";
import Services from "@/components/Services";
import Awards from "@/components/Awards";
import OffersBar from "@/components/OffersBar";
import HospitalAtAGlance from "../components/HospitalAtAGlance";
import WhySrishti from "@/components/WhySrishti";
import DoctorsShowcase from "@/components/DoctorsShowcase";
import PatientStoriesSection from "./PatientStoriesSection";
import BlogsSection from "./BlogsSection";
import FaqTeaser from "@/components/FaqTeaser";
import EmergencyBand from "@/components/EmergencyBand";
import { getDepartments, getDoctors, getFaqs } from "@/lib/data";
import InsurancePartners from "@/components/InsurancePartners";
export default async function Home() {
  const [departments, doctors, faqs] = await Promise.all([getDepartments(), getDoctors(), getFaqs()]);

  return (
    <>
      <OffersBar />
      <HeroCarousel />
      <QuickPanel departments={departments} />
      <HospitalAtAGlance departmentCount={departments.length} doctorCount={doctors.length} />
      <Specialities departments={departments} />
      <Services />
      <InsurancePartners/>
      <WhySrishti />
      <DoctorsShowcase doctors={doctors} />
      <PatientStoriesSection />
      <Awards />
      <BlogsSection />
      <FaqTeaser faqs={faqs} />
      <EmergencyBand />
    </>
  );
}
