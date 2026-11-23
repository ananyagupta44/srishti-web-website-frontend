import type { Metadata } from "next";
import { Suspense } from "react";
import { Figtree, Jost } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { HeaderWithData, FooterWithData } from "@/components/SiteChrome";

const display = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], style: ["normal", "italic"], variable: "--font-display-face", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body-face", display: "swap" });

export const metadata: Metadata = {
  title: "Srishti Hospital | Care like a companion",
  description: "Book appointments and access your reports at Srishti Hospital, Jaipur.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <AuthProvider>
          <Suspense fallback={<Header departments={[]} services={[]} />}>
            <HeaderWithData />
          </Suspense>
          <main>{children}</main>
          <Suspense fallback={<Footer departments={[]} />}>
            <FooterWithData />
          </Suspense>
        </AuthProvider>
      </body>
    </html>
  );
}