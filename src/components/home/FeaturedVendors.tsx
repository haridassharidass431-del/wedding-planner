"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, MapPin, Star } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function FeaturedVendors({
  vendors,
  isPreviewData,
}: {
  vendors: VendorSummary[];
  isPreviewData: boolean;
}) {
  const { locale, t } = useLanguage();

  return (
    <section className="border-y border-[#E8DBC5] bg-[#F7F1E5]/70">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-2xl font-bold text-[#1B1615] sm:text-3xl">
                {t.sections.featuredTitle}
              </h2>
              {isPreviewData && (
                <span className="rounded-full border border-[#DFCDAE] bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#6E490E]">
                  {locale === "ta" ? "மாதிரி பட்டியல் (Phase 1)" : "Phase 1 Showcase"}
                </span>
              )}
            </div>
            <p className="mt-1 text-sm text-[#5F5551]">
              {t.sections.featuredSubtitle}
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C1D26] hover:underline"
          >
            <span>{t.sections.viewAllVendors}</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {vendors.slice(0, 6).map((vendor) => {
            const districtObj = TAMIL_NADU_DISTRICTS.find(
              (d) => d.slug === vendor.district
            );
            const districtLabel = districtObj
              ? locale === "ta"
                ? districtObj.nameTa
                : districtObj.nameEn
              : vendor.district;

            return (
              <article
                key={vendor.id}
                className="overflow-hidden rounded-2xl border border-[#E8DBC5] bg-white shadow-xs transition hover:shadow-md flex flex-col"
              >
                <div className="relative h-48 w-full bg-[#EFE5D5]">
                  {vendor.cover_image_url && (
                    <Image
                      src={vendor.cover_image_url}
                      alt={vendor.business_name_en}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  )}
                  <div className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#1B1615]/80 px-2.5 py-1 text-[11px] font-semibold text-[#F5E6C4] backdrop-blur-xs">
                    <BadgeCheck className="h-3.5 w-3.5 text-[#E9C46A]" />
                    <span>{t.vendorCard.verifiedBadge}</span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-base font-bold text-[#1B1615]">
                      {locale === "ta" && vendor.business_name_ta
                        ? vendor.business_name_ta
                        : vendor.business_name_en}
                    </h3>
                    {vendor.average_rating ? (
                      <div className="inline-flex shrink-0 items-center gap-1 rounded-md bg-[#FFF8EB] px-2 py-0.5 text-xs font-bold text-[#6E490E]">
                        <Star className="h-3.5 w-3.5 fill-[#C8922A] text-[#C8922A]" />
                        <span>{vendor.average_rating.toFixed(1)}</span>
                      </div>
                    ) : null}
                  </div>

                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-[#5F5551]">
                    <MapPin className="h-3.5 w-3.5 text-[#7C1D26]" />
                    <span>
                      {vendor.city_area ? `${vendor.city_area} • ` : ""}
                      {districtLabel}
                    </span>
                  </p>

                  <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-[#5F5551]">
                    {locale === "ta" && vendor.description_ta
                      ? vendor.description_ta
                      : vendor.description_en}
                  </p>

                  <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#F4ECE0]">
                    <div>
                      <p className="text-[11px] text-[#8A7D77]">
                        {t.vendorCard.startingFrom}
                      </p>
                      <p className="text-base font-bold text-[#7C1D26]">
                        {formatINR(vendor.starting_price_inr)}
                      </p>
                    </div>
                    <Link
                      href={`/vendors/${vendor.slug}`}
                      className="rounded-lg bg-[#7C1D26] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#581219] transition"
                    >
                      {t.vendorCard.viewProfile}
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
