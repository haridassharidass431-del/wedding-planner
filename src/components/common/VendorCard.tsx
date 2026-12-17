"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { BadgeCheck, Heart, MapPin, Star, Users } from "lucide-react";
import { MahalImagePlaceholder } from "@/components/common/MahalImagePlaceholder";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function CustomerVendorCard({
  vendor,
  initialSaved = false,
}: {
  vendor: VendorSummary;
  initialSaved?: boolean;
}) {
  const { locale, t } = useLanguage();
  const [saved, setSaved] = useState(initialSaved);
  const [notice, setNotice] = useState<string | null>(null);

  const distObj = TAMIL_NADU_DISTRICTS.find((d) => d.slug === vendor.district);
  const distLabel = distObj
    ? locale === "ta"
      ? distObj.nameTa
      : distObj.nameEn
    : vendor.district;

  async function handleToggleFavorite() {
    setNotice(null);
    const method = saved ? "DELETE" : "POST";
    const url = saved
      ? `/api/favorites?vendorId=${encodeURIComponent(vendor.id)}`
      : "/api/favorites";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: saved ? undefined : JSON.stringify({ vendorId: vendor.id }),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setNotice(
        data.error ??
          (locale === "ta"
            ? "சேமிக்க உள்நுழையவும்."
            : "Sign in to save vendors.")
      );
      return;
    }

    setSaved((prev) => !prev);
  }

  const displayName =
    locale === "ta" && vendor.business_name_ta
      ? vendor.business_name_ta
      : vendor.business_name_en;

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[#C9A24A]/35 bg-white shadow-xs transition hover:border-[#8B1428]/50 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full bg-[#FFF8EC]">
        <Link href={`/vendors/${vendor.slug}`} className="block h-full w-full">
          {vendor.cover_image_url ? (
            <Image
              src={vendor.cover_image_url}
              alt={vendor.business_name_en}
              fill
              sizes="(max-width: 768px) 100vw, 400px"
              className="object-cover"
            />
          ) : (
            <MahalImagePlaceholder title={displayName} />
          )}
        </Link>

        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-[#29221E]/90 px-2.5 py-1 text-[11px] font-semibold text-[#FFF8EC] backdrop-blur-xs">
          <BadgeCheck className="h-3.5 w-3.5 text-[#C9A24A]" />
          {t.vendorCard.verifiedBadge}
        </span>

        <button
          type="button"
          onClick={handleToggleFavorite}
          aria-label={t.vendorCard.saveFavorite}
          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-[#FFF8EC]/95 text-[#29221E] shadow-xs transition hover:text-[#8B1428]"
        >
          <Heart
            className={`h-4 w-4 ${saved ? "fill-[#8B1428] text-[#8B1428]" : ""}`}
          />
        </button>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link
            href={`/vendors/${vendor.slug}`}
            className="text-sm sm:text-base font-bold text-[#29221E] transition hover:text-[#8B1428]"
          >
            {displayName}
          </Link>
          {typeof vendor.average_rating === "number" &&
          vendor.average_rating > 0 ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-2 py-0.5 text-xs font-bold text-[#7A5B14]">
              <Star className="h-3.5 w-3.5 fill-[#C9A24A] text-[#C9A24A]" />
              {vendor.average_rating.toFixed(1)}
            </span>
          ) : null}
        </div>

        <p className="mt-1 inline-flex items-center gap-1 text-xs text-[#5E524C]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B1428]" />
          <span className="truncate">
            {[
              vendor.locality || vendor.town_city || vendor.city_area,
              distLabel,
              vendor.pin_code,
            ]
              .filter(Boolean)
              .join(" • ")}
          </span>
        </p>

        {vendor.capacity_seating ? (
          <p className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[#5E524C]">
            <Users className="h-3 w-3 text-[#C9A24A]" />
            <span>
              {vendor.capacity_seating} {locale === "ta" ? "இருக்கைகள்" : "seats"}
              {vendor.capacity_dining
                ? ` • ${vendor.capacity_dining} ${
                    locale === "ta" ? "உணவு" : "dining"
                  }`
                : ""}
            </span>
          </p>
        ) : null}

        <p className="mt-2 line-clamp-2 text-xs text-[#5E524C]">
          {locale === "ta" && vendor.description_ta
            ? vendor.description_ta
            : vendor.description_en}
        </p>

        {notice && (
          <p className="mt-2 rounded-lg bg-[#FFF8EC] px-2.5 py-1.5 text-[11px] text-[#7A5B14]">
            {notice}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between border-t border-[#EAD9BF] pt-3">
          <div>
            <p className="text-[11px] text-[#5E524C]">
              {t.vendorCard.startingFrom}
            </p>
            <p className="text-base font-bold text-[#8B1428]">
              {formatINR(vendor.starting_price_inr)}
            </p>
          </div>
          <Link
            href={`/vendors/${vendor.slug}`}
            className="inline-flex min-h-[40px] items-center rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6E0F1F]"
          >
            {t.vendorCard.viewProfile}
          </Link>
        </div>
      </div>
    </article>
  );
}
