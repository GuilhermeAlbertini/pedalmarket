import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import CookieConsent from "@/components/CookieConsent";
import PwaInstall from "@/components/PwaInstall";
import BottomNav from "@/components/BottomNav";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const viewport: Viewport = {
  themeColor: "#1E3A5F",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
};

export const metadata: Metadata = {
  title: {
    default: "PedalMarket — Marketplace de Bikes",
    template: "%s | PedalMarket",
  },
  description:
    "Marketplace especializado em bikes: Road, TT, Gravel, MTB e mais. Compre e venda bicicletas diretamente com ciclistas de todo o Brasil. Sem intermediários, sem comissão.",
  metadataBase: new URL(BASE),
  openGraph: {
    siteName: "PedalMarket",
    locale: "pt_BR",
    type: "website",
    images: [
      {
        url: "https://placehold.co/1200x630/1E3A5F/F97316?text=PedalMarket",
        width: 1200,
        height: 630,
        alt: "PedalMarket — Marketplace de Bikes",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
  },
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "PedalMarket",
  },
  formatDetection: {
    telephone: false,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const session = await auth();
  return (
    <html lang="pt-BR" className={`${geist.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-[#FAFAFA] text-[#0F172A]">
        <SessionProvider session={session}>
          <Header />
          <div className="flex-1 flex flex-col pb-14 md:pb-0">{children}</div>
          <Footer />
          <BottomNav />
          <CookieConsent />
          <PwaInstall />
        </SessionProvider>
      </body>
    </html>
  );
}
