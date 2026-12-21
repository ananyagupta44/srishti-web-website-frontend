import { Suspense } from "react";
import HeroCarousel from "@/components/HeroCarousel";
import QuickPanel from "@/components/QuickPanel";
import Specialities from "@/components/Specialities";
import Services from "@/components/Services";
import Awards from "@/components/Awards";
import OffersBar from "@/components/OffersBar";
import InsurancePartners from "@/components/InsurancePartners";
import CorporatePartners from "@/components/CorporatePartners";
import HospitalAtAGlance from "@/components/HospitalAtAGlance";
import WhySrishti from "@/components/WhySrishti";
import DoctorsShowcase from "@/components/DoctorsShowcase";
import PatientStoriesSection from "./PatientStoriesSection";
import BlogsSection from "./BlogsSection";
import FaqTeaser from "@/components/FaqTeaser";
import EmergencyBand from "@/components/EmergencyBand";
import { getDepartments, getDoctors, getFaqs } from "@/lib/data";

export default async function Home() {
  const [departments, doctors, faqs] = await Promise.all([getDepartments(), getDoctors(), getFaqs()]);

  return (
    <>
      <OffersBar />
      <HeroCarousel />
      {/* hidden on phones */}
      <div className="hidden md:block"><QuickPanel departments={departments} /></div>
      <HospitalAtAGlance departmentCount={departments.length} doctorCount={doctors.length} />
      <Specialities departments={departments} />
      <Services />
      <InsurancePartners />
      <CorporatePartners preview />
      <WhySrishti />
      <DoctorsShowcase doctors={doctors} />
      <Suspense fallback={null}><PatientStoriesSection /></Suspense>
      <Awards />
      <Suspense fallback={null}><BlogsSection /></Suspense>
      <FaqTeaser faqs={faqs} />
      <EmergencyBand />
    </>
  );
}
