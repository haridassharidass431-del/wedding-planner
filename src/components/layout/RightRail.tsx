"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgeCheck, MapPin } from "lucide-react";
import { SHOWCASE_VENDORS } from "@/data/catalogPreview";
import { EVENT_OCCASIONS } from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";

export function RightRail() {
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

  const localPicks = SHOWCASE_VENDORS.filter(
    (v) => v.district === "thiruvarur"
  ).slice(0, 3);

  return (
    <aside className="hidden xl:block xl:w-[300px] xl:shrink-0 space-y-5">
      <div className="rounded-2xl border border-[#E8DBC5] bg-white p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-bold text-[#1B1615]">
            {locale === "ta" ? "அருகில் பிரபலமானவை" : "Popular nearby"}
          </h2>
          <Link
            href="/explore?district=thiruvarur"
            className="text-xs font-semibold text-[#7C1D26] hover:underline"
          >
            {locale === "ta" ? "அனைத்தும்" : "See all"}
          </Link>
        </div>

        <div className="space-y-3">
          {localPicks.map((vendor) => (
            <Link
              key={vendor.id}
              href={`/vendors/${vendor.slug}`}
              className="flex items-center gap-3 rounded-xl p-1.5 hover:bg-[#FCF9F2] transition"
            >
              <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#EFE5D5]">
                {vendor.cover_image_url && (
                  <Image
                    src={vendor.cover_image_url}
                    alt={vendor.business_name_en}
                    fill
                    sizes="44px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1 truncate text-xs font-bold text-[#1B1615]">
                  <span className="truncate">
                    {locale === "ta" && vendor.business_name_ta
                      ? vendor.business_name_ta
                      : vendor.business_name_en}
                  </span>
                  <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#C8922A]" />
                </p>
                <p className="flex items-center gap-1 text-[11px] text-[#5F5551]">
                  <MapPin className="h-3 w-3 text-[#7C1D26]" />
                  <span className="truncate">{vendor.city_area}</span>
                </p>
              </div>
              <span className="text-[11px] font-bold text-[#7C1D26]">
                {formatINR(vendor.starting_price_inr)}
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Event Occasions */}
      <div className="rounded-2xl border border-[#E8DBC5] bg-white p-4">
        <h2 className="text-sm font-bold text-[#1B1615] mb-3">
          {locale === "ta" ? "நிகழ்வு வகைகள்" : "Event types"}
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {EVENT_OCCASIONS.map((occ) => (
            <Link
              key={occ.slug}
              href={`/explore?q=${encodeURIComponent(occ.nameEn)}`}
              className="rounded-full border border-[#E8DBC5] bg-[#FCF9F2] px-3 py-1 text-xs font-medium text-[#3F3735] hover:border-[#7C1D26] hover:text-[#7C1D26] transition"
            >
              {locale === "ta" ? occ.nameTa : occ.nameEn}
            </Link>
          ))}
        </div>
      </div>
    </aside>
  );
}
