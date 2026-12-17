import type { Metadata } from "next";
import { getAccountSessionSummary } from "@/lib/auth/guards";
import { BRANDING } from "@/lib/constants/branding";
import { isSupabaseConfigured } from "@/lib/env";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { getServerLocale } from "@/lib/i18n/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { AppShell } from "@/components/layout/AppShell";
import type { VendorSummary } from "@/types/domain";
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

async function getRecommendedVendors(): Promise<VendorSummary[]> {
  if (!isSupabaseConfigured()) {
    return [];
  }
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return [];
    }
    const { data } = await supabase
      .from("vendors")
      .select(
        "id, slug, business_name_en, business_name_ta, category, district, town_city, locality, pin_code, city_area, description_en, description_ta, starting_price_inr, approval_status, is_featured, cover_image_url, capacity_seating, capacity_dining"
      )
      .eq("approval_status", "approved")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(3);

    return (data as VendorSummary[]) ?? [];
  } catch {
    return [];
  }
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [initialLocale, session, recommendedVendors] = await Promise.all([
    getServerLocale(),
    getAccountSessionSummary(),
    getRecommendedVendors(),
  ]);

  return (
    <html lang={initialLocale === "ta" ? "ta" : "en"}>
      <body className="min-h-screen bg-[#F8F5EF] text-[#29221E] antialiased">
        <LanguageProvider initialLocale={initialLocale}>
          <AppShell session={session} recommendedVendors={recommendedVendors}>
            {children}
          </AppShell>
        </LanguageProvider>
      </body>
    </html>
  );
}
