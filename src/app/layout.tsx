import type { Metadata } from "next";
import { getAccountSessionSummary } from "@/lib/auth/guards";
import { BRANDING } from "@/lib/constants/branding";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { getServerLocale } from "@/lib/i18n/server";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: `${BRANDING.name} — ${BRANDING.taglineEn}`,
    template: `%s | ${BRANDING.name}`,
  },
  description:
    "HAVENTRA is a bilingual (Tamil + English) Event Management Marketplace launching in Thiruvarur, Tamil Nadu. Discover. Connect. Celebrate.",
  icons: {
    icon: BRANDING.logoPath,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialLocale, session] = await Promise.all([
    getServerLocale(),
    getAccountSessionSummary(),
  ]);

  return (
    <html lang={initialLocale === "ta" ? "ta" : "en"}>
      <body className="min-h-screen bg-[#FCF9F2] text-[#1B1615] antialiased">
        <LanguageProvider initialLocale={initialLocale}>
          <AppShell session={session}>{children}</AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
