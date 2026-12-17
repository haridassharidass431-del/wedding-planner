"use client";

import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { CustomerVendorCard } from "@/components/common/VendorCard";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { VendorSummary } from "@/types/domain";

export function FeaturedVendors({
  vendors,
  savedIds = [],
}: {
  vendors: VendorSummary[];
  savedIds?: string[];
}) {
  const { locale, t } = useLanguage();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#29221E] sm:text-xl">
            {t.sections.featuredTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#5E524C]">
            {t.sections.featuredSubtitle}
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-semibold text-[#8B1428] hover:underline"
        >
          <span>{t.sections.viewAllVendors}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {vendors.length === 0 ? (
        <EmptyState
          icon={Store}
          title={
            locale === "ta"
              ? "சிறப்பு விற்பனையாளர்கள் விரைவில் சேர்க்கப்படுவர்"
              : "No featured vendors published yet"
          }
          description={
            locale === "ta"
              ? "HAVENTRA நிர்வாக ஒப்புதல் பெற்ற உண்மையான விற்பனையாளர்கள் மட்டுமே இங்கே காண்பிக்கப்படுவர்."
              : "HAVENTRA lists only real vendors verified and approved by our admin team. Check back soon or explore all districts."
          }
          actionLabel={locale === "ta" ? "அனைத்து பிரிவுகளையும் காண்க" : "Explore Marketplace"}
          actionHref="/explore"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vendors.slice(0, 4).map((vendor) => (
            <CustomerVendorCard
              key={vendor.id}
              vendor={vendor}
              initialSaved={savedIds.includes(vendor.id)}
            />
          ))}
        </div>
      )}
    </section>
  );
}
