"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, MapPin, Sparkles, Store } from "lucide-react";
import { MahalImagePlaceholder } from "@/components/common/MahalImagePlaceholder";
import { EVENT_OCCASIONS } from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function RightRail({ vendors = [] }: { vendors?: VendorSummary[] }) {
  const pathname = usePathname();
  const { locale } = useLanguage();

  // Keep Vendor & Admin workspace tables spacious without a right rail
  if (
    pathname === "/reels" ||
    pathname.startsWith("/vendor") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  return (
    <aside className="hidden xl:block xl:w-[300px] xl:shrink-0 space-y-5">
      <div className="rounded-2xl border border-[#C9A24A]/40 bg-white p-4 shadow-xs">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#29221E]">
            <Sparkles className="h-4 w-4 text-[#C9A24A]" />
            <span>
              {locale === "ta"
                ? "பரிந்துரைக்கப்படும் விற்பனையாளர்கள்"
                : "Recommended vendors"}
            </span>
          </h2>
          <Link
            href="/explore"
            className="text-xs font-semibold text-[#8B1428] hover:underline"
          >
            {locale === "ta" ? "அனைத்தும்" : "See all"}
          </Link>
        </div>

        {vendors.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-5 text-center">
            <Store className="mx-auto mb-1.5 h-5 w-5 text-[#8B1428]" />
            <p className="text-xs font-semibold text-[#29221E]">
              {locale === "ta"
                ? "பரிந்துரைகள் விரைவில்"
                : "Verified recommendations soon"}
            </p>
            <p className="mt-1 text-[11px] leading-relaxed text-[#5E524C]">
              {locale === "ta"
                ? "நிர்வாகம் ஒப்புதல் அளித்த விற்பனையாளர்கள் இங்கே தோன்றுவர்."
                : "Approved Tamil Nadu vendors will appear here automatically once verified."}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {vendors.slice(0, 3).map((vendor) => (
              <Link
                key={vendor.id}
                href={`/vendors/${vendor.slug}`}
                className="flex items-center gap-3 rounded-xl p-1.5 transition hover:bg-[#FFF8EC]"
              >
                <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#FFF8EC]">
                  {vendor.cover_image_url ? (
                    <Image
                      src={vendor.cover_image_url}
                      alt={vendor.business_name_en}
                      fill
                      sizes="44px"
                      className="object-cover"
                    />
                  ) : (
                    <MahalImagePlaceholder
                      title={vendor.business_name_en}
                      compact
                    />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1 truncate text-xs font-bold text-[#29221E]">
                    <span className="truncate">
                      {locale === "ta" && vendor.business_name_ta
                        ? vendor.business_name_ta
                        : vendor.business_name_en}
                    </span>
                    <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#C9A24A]" />
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-[#5E524C]">
                    <MapPin className="h-3 w-3 text-[#8B1428]" />
                    <span className="truncate">
                      {vendor.town_city || vendor.city_area || vendor.district}
                    </span>
                  </p>
                </div>
                <span className="text-[11px] font-bold text-[#8B1428]">
                  {vendor.starting_price_inr > 0
                    ? formatINR(vendor.starting_price_inr)
                    : locale === "ta"
                    ? "கேட்கவும்"
                    : "Quote"}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Event Occasions */}
      <div className="rounded-2xl border border-[#C9A24A]/40 bg-white p-4 shadow-xs">
        <h2 className="mb-3 text-sm font-bold text-[#29221E]">
          {locale === "ta" ? "நிகழ்வு வகைகள்" : "Event categories"}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {EVENT_OCCASIONS.map((occ) => (
            <Link
              key={occ.slug}
              href={`/explore?q=${encodeURIComponent(occ.nameEn)}`}
              className="rounded-full border border-[#C9A24A]/40 bg-[#FFF8EC] px-3 py-1.5 text-xs font-medium text-[#29221E] transition hover:border-[#8B1428] hover:text-[#8B1428]"
            >
              {locale === "ta" ? occ.nameTa : occ.nameEn}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
