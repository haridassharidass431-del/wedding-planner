"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Eye, Heart, MapPin, Play } from "lucide-react";
import { SHOWCASE_REELS } from "@/data/catalogPreview";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function ReelsFeedClient() {
  const { locale } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [likedIds, setLikedIds] = useState<string[]>([]);

  const reels = useMemo(() => {
    if (!selectedDistrict) return SHOWCASE_REELS;
    return SHOWCASE_REELS.filter((r) => r.district === selectedDistrict);
  }, [selectedDistrict]);

  function toggleLike(id: string) {
    setLikedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1B1615] sm:text-4xl">
            {locale === "ta"
              ? "HAVENTRA நிகழ்வு ரீல்ஸ் தொகுப்பு"
              : "HAVENTRA Event Reels Feed"}
          </h1>
          <p className="mt-1 text-sm text-[#5F5551]">
            {locale === "ta"
              ? "தமிழ்நாடு முழுவதும் உள்ள நிகழ்வு அலங்காரம் மற்றும் விருந்து காணொளிகளைப் பாருங்கள்."
              : "Short vertical showcases from approved Tamil Nadu wedding & event creators."}
          </p>
        </div>

        <select
          value={selectedDistrict}
          onChange={(e) => setSelectedDistrict(e.target.value)}
          className="rounded-xl border border-[#DFCDAE] bg-white px-3.5 py-2.5 text-sm text-[#1B1615]"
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

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reels.map((reel) => {
          const liked = likedIds.includes(reel.id);
          return (
            <div
              key={reel.id}
              className="group relative overflow-hidden rounded-2xl border border-[#E8DBC5] bg-[#1B1615] aspect-[9/15] shadow-sm"
            >
              {reel.thumbnail_url && (
                <Image
                  src={reel.thumbnail_url}
                  alt={reel.title_en}
                  fill
                  sizes="(max-width: 768px) 50vw, 25vw"
                  className="object-cover opacity-85"
                />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent" />
              <div className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm">
                <Play className="h-4 w-4 fill-white" />
              </div>

              <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/50 px-2 py-0.5 text-[10px] font-semibold text-[#E9C46A]">
                  <MapPin className="h-3 w-3" />
                  {reel.district}
                </span>
                <h2 className="mt-2 text-sm font-bold leading-snug">
                  {locale === "ta" && reel.title_ta
                    ? reel.title_ta
                    : reel.title_en}
                </h2>
                <Link
                  href={`/vendors/${reel.vendor_slug}`}
                  className="mt-1 block text-xs text-[#E9C46A] hover:underline"
                >
                  {locale === "ta" ? reel.vendor_name_ta : reel.vendor_name_en}
                </Link>

                <div className="mt-3 flex items-center justify-between border-t border-white/15 pt-2.5 text-xs">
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
    </div>
  );
}
