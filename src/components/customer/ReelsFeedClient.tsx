"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Eye, Film, Heart, MapPin, Play } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { MahalImagePlaceholder } from "@/components/common/MahalImagePlaceholder";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { ReelItem } from "@/types/domain";

export function ReelsFeedClient({
  initialReels,
}: {
  initialReels: ReelItem[];
}) {
  const { locale } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const reels = useMemo(() => {
    if (!selectedDistrict) return initialReels;
    return initialReels.filter((r) => r.district === selectedDistrict);
  }, [initialReels, selectedDistrict]);

  function toggleLike(id: string) {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#29221E]">
            {locale === "ta"
              ? "HAVENTRA நிகழ்வு ரீல்ஸ்"
              : "HAVENTRA Event Reels"}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5E524C]">
            {locale === "ta"
              ? "உண்மையான மண்டப அலங்காரம் மற்றும் விருந்து காணொளிகளைப் பாருங்கள்."
              : "Watch real wedding setups, decor, and feast highlights before shortlisting."}
          </p>
        </div>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="min-h-[44px] rounded-xl border border-[#C9A24A]/35 bg-white px-3.5 py-2 text-sm text-[#29221E]"
        >
          <option value="">
            {locale === "ta" ? "அனைத்து மாவட்டங்கள்" : "All Districts"}
          </option>
          {TAMIL_NADU_DISTRICTS.map((d) => (
            <option key={d.slug} value={d.slug}>
              {locale === "ta" ? d.nameTa : d.nameEn}
            </option>
          ))}
        </select>
      </div>

      {reels.length === 0 ? (
        <EmptyState
          icon={Film}
          title={
            locale === "ta"
              ? "நிகழ்வு காணொளிகள் இன்னும் வெளியிடப்படவில்லை"
              : "No event reels published yet"
          }
          description={
            locale === "ta"
              ? "அங்கீகரிக்கப்பட்ட விற்பனையாளர்கள் பதிவேற்றிய உண்மையான காணொளிகள் மட்டுமே இங்கே தோன்றும்."
              : "Verified videos uploaded by approved Tamil Nadu vendors will appear here automatically."
          }
          actionLabel={locale === "ta" ? "விற்பனையாளர்களைத் தேடுக" : "Explore Vendors"}
          actionHref="/explore"
        />
      ) : (
        <div className="grid gap-4 grid-cols-2 sm:grid-cols-3">
          {reels.map((reel) => {
            const liked = likedIds.includes(reel.id);
            return (
              <div
                key={reel.id}
                className="group relative overflow-hidden rounded-2xl border border-[#C9A24A]/35 bg-[#8B1428] aspect-[9/15] shadow-xs"
              >
                {reel.thumbnail_url ? (
                  <Image
                    src={reel.thumbnail_url}
                    alt={reel.title_en}
                    fill
                    sizes="(max-width: 768px) 50vw, 240px"
                    className="object-cover opacity-85"
                  />
                ) : (
                  <MahalImagePlaceholder title={reel.vendor_name_en} />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
                <div className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs">
                  <Play className="h-4 w-4 fill-white" />
                </div>

                <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                  <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-[#C9A24A]">
                    <MapPin className="h-3 w-3" />
                    {reel.district}
                  </span>
                  <h2 className="mt-1.5 text-xs sm:text-sm font-bold leading-snug line-clamp-2">
                    {locale === "ta" && reel.title_ta
                      ? reel.title_ta
                      : reel.title_en}
                  </h2>
                  {reel.vendor_slug && (
                    <Link
                      href={`/vendors/${reel.vendor_slug}`}
                      className="mt-1 block truncate text-[11px] text-[#C9A24A] hover:underline"
                    >
                      {locale === "ta" ? reel.vendor_name_ta : reel.vendor_name_en}
                    </Link>
                  )}

                  <div className="mt-2.5 flex items-center justify-between border-t border-white/15 pt-2 text-[11px]">
                    <span className="inline-flex items-center gap-1 text-white/85">
                      <Eye className="h-3.5 w-3.5" />
                      {reel.views_count.toLocaleString("en-IN")}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleLike(reel.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-1 text-white hover:bg-white/25"
                    >
                      <Heart
                        className={`h-3.5 w-3.5 ${
                          liked ? "fill-rose-500 text-rose-500" : ""
                        }`}
                      />
                      <span>
                        {(reel.likes_count + (liked ? 1 : 0)).toLocaleString("en-IN")}
                      </span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
