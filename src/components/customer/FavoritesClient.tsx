"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Heart, MapPin, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorSummary } from "@/types/domain";

export function FavoritesClient({
  vendors: initialVendors,
}: {
  vendors: VendorSummary[];
}) {
  const { locale, t } = useLanguage();
  const [vendors, setVendors] = useState(initialVendors);

  async function removeFavorite(vendorId: string) {
    const res = await fetch(
      `/api/favorites?vendorId=${encodeURIComponent(vendorId)}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setVendors((prev) => prev.filter((v) => v.id !== vendorId));
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          {t.customer.favoritesTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-200">
          {t.customer.favoritesSubtitle}
        </p>
      </div>

      {vendors.length === 0 ? (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-8 text-center shadow-xs">
          <Heart className="mx-auto h-10 w-10 text-[#8B1428]" />
          <p className="mt-3 text-sm font-bold text-[#29221E]">
            {t.customer.noFavorites}
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex min-h-[44px] items-center rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E0F1F] transition"
          >
            {t.nav.explore}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="flex items-center gap-3 rounded-2xl border border-[#C9A24A]/35 bg-white p-3.5 shadow-xs"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100">
                {vendor.cover_image_url && (
                  <Image
                    src={vendor.cover_image_url}
                    alt={vendor.business_name_en}
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <Link
                  href={`/vendors/${vendor.slug}`}
                  className="block truncate text-sm font-bold text-[#29221E] hover:text-[#8B1428]"
                >
                  {locale === "ta" && vendor.business_name_ta
                    ? vendor.business_name_ta
                    : vendor.business_name_en}
                </Link>
                <p className="flex items-center gap-1 text-xs text-[#5E524C]">
                  <MapPin className="h-3 w-3 text-[#8B1428]" />
                  <span>{vendor.district}</span>
                </p>
                <p className="mt-1 text-xs font-bold text-[#8B1428]">
                  {formatINR(vendor.starting_price_inr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeFavorite(vendor.id)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-700"
                aria-label="Remove favorite"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
