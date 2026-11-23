import { Suspense } from "react";
import type { Metadata } from "next";
import OtpFlow from "@/components/auth/OtpFlow";

export const metadata: Metadata = { title: "Log in | Srishti Hospital" };

export default function LoginPage() {
  return <Suspense><OtpFlow mode="login" /></Suspense>;
}