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
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1615]">
          {t.customer.favoritesTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5F5551]">
          {t.customer.favoritesSubtitle}
        </p>
      </div>

      {vendors.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <Heart className="mx-auto h-10 w-10 text-[#C8922A]" />
          <p className="mt-3 text-sm font-bold text-[#1B1615]">
            {t.customer.noFavorites}
          </p>
          <Link
            href="/explore"
            className="mt-4 inline-flex rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white"
          >
            {t.nav.explore}
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {vendors.map((vendor) => (
            <div
              key={vendor.id}
              className="flex items-center gap-3 rounded-2xl border border-[#E8DBC5] bg-white p-3.5"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#EFE5D5]">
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
                  className="block truncate text-sm font-bold text-[#1B1615] hover:text-[#7C1D26]"
                >
                  {locale === "ta" && vendor.business_name_ta
                    ? vendor.business_name_ta
                    : vendor.business_name_en}
                </Link>
                <p className="flex items-center gap-1 text-xs text-[#5F5551]">
                  <MapPin className="h-3 w-3 text-[#7C1D26]" />
                  <span>{vendor.district}</span>
                </p>
                <p className="mt-1 text-xs font-bold text-[#7C1D26]">
                  {formatINR(vendor.starting_price_inr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => removeFavorite(vendor.id)}
                className="rounded-lg p-2 text-[#8A7D77] hover:bg-rose-50 hover:text-rose-700"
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
