import type { Metadata } from "next";
import { BRANDING } from "@/lib/constants/branding";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { getServerLocale } from "@/lib/i18n/server";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MobileNav } from "@/components/layout/MobileNav";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${BRANDING.name} — ${BRANDING.taglineEn}`,
    template: `%s | ${BRANDING.name}`,
  },
  description:
    "HAVENTRA is a bilingual (Tamil + English) event discovery and booking marketplace for Tamil Nadu, India. Discover. Connect. Celebrate.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const initialLocale = await getServerLocale();

  return (
    <html lang={initialLocale === "ta" ? "ta" : "en"}>
      <body className="min-h-screen flex flex-col bg-[#FCF9F2] text-[#1B1615] antialiased">
        <LanguageProvider initialLocale={initialLocale}>
          <Navbar />
          <main className="flex-1 pb-20 md:pb-0">{children}</main>
          <Footer />
          <MobileNav />
        </LanguageProvider>
      </body>
    </html>
  );
}
