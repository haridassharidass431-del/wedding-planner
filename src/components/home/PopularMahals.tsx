"use client";

import Link from "next/link";
import { ArrowRight, Building2 } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { CustomerVendorCard } from "@/components/common/VendorCard";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { VendorSummary } from "@/types/domain";

export function PopularMahals({
  mahals,
  savedIds = [],
}: {
  mahals: VendorSummary[];
  savedIds?: string[];
}) {
  const { locale, t } = useLanguage();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#29221E] sm:text-xl">
            {t.sections.popularMahalsTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#5E524C]">
            {t.sections.popularMahalsSubtitle}
          </p>
        </div>
        <Link
          href="/explore?category=kalyana-mandapam"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-semibold text-[#8B1428] hover:underline"
        >
          <span>{t.sections.viewAllVendors}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {mahals.length === 0 ? (
        <EmptyState
          icon={Building2}
          title={
            locale === "ta"
              ? "சரிபார்க்கப்பட்ட கல்யாண மண்டபங்கள் விரைவில்"
              : "No approved marriage halls listed yet"
          }
          description={
            locale === "ta"
              ? "திருவாரூர் மற்றும் தமிழ்நாடு முழுவதும் உள்ள மண்டபங்கள் நிர்வாக ஒப்புதலுக்குப் பிறகு இங்கே தோன்றும்."
              : "Genuine marriage halls in Thiruvarur and Tamil Nadu will appear here once photos and details are admin-approved."
          }
          actionLabel={locale === "ta" ? "மண்டபங்களைத் தேடுக" : "Browse Marriage Halls"}
          actionHref="/explore?category=kalyana-mandapam"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {mahals.slice(0, 4).map((mahal) => (
            <CustomerVendorCard
              key={mahal.id}
              vendor={mahal}
              initialSaved={savedIds.includes(mahal.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
