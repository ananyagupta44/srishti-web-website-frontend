import type { Metadata } from "next";
import "@flaticon/flaticon-uicons/css/thin/rounded.css";
import { Suspense } from "react";
import { Figtree, Jost } from "next/font/google";
import "./globals.css";
import { SiteLanguage } from "@/components/SiteLanguage";
import { AuthProvider } from "@/lib/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { HeaderWithData, FooterWithData } from "@/components/SiteChrome";
import AppDownloadDock from "@/components/AppDownloadDock";
import IntroVideo from "@/components/IntroVideo";
import HospitalChatbot from "@/components/HospitalChatbot";
import "./chatbot.css";

const display = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-display-face", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  title: "Srishti Hospital, Jaipur",
  description: "Book appointments and access your reports at Srishti Hospital, Jaipur.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <AppDownloadDock />
        <AuthProvider>
          <SiteLanguage>
            <Suspense fallback={<Header departments={[]} services={[]} />}>
              <HeaderWithData />
            </Suspense>
            <IntroVideo />
            <main>{children}</main>
            <Suspense fallback={<Footer departments={[]} />}>
              <FooterWithData />
            </Suspense>
            <HospitalChatbot />
          </SiteLanguage>
        </AuthProvider>
      </body>
    </html>
  );
}