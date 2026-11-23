import { Suspense } from "react";
import type { Metadata } from "next";
import OtpFlow from "@/components/auth/OtpFlow";

export const metadata: Metadata = { title: "Create your account | Srishti Hospital" };

export default function RegisterPage() {
  return <Suspense><OtpFlow mode="register" /></Suspense>;
}