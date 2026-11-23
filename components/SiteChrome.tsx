import Header from "./Header";
import Footer from "./Footer";
import { getDepartments, getServices } from "@/lib/data";

export async function HeaderWithData() {
const [departments, services] = await Promise.all([getDepartments(), getServices(false)]);  return <Header departments={departments} services={services} />;
}

export async function FooterWithData() {
  const departments = await getDepartments();
  return <Footer departments={departments} />;
}