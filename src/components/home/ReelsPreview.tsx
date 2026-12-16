"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Heart, Play } from "lucide-react";
import { SHOWCASE_REELS } from "@/data/catalogPreview";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function ReelsPreview() {
  const { locale, t } = useLanguage();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-2">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1B1615]">
            {t.sections.reelsTitle}
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5F5551]">
            {t.sections.reelsSubtitle}
          </p>
        </div>
        <Link
          href="/reels"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#7C1D26] hover:underline"
        >
          <span>{t.sections.viewAllReels}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {SHOWCASE_REELS.map((reel) => (
          <Link
            key={reel.id}
            href={`/reels?highlight=${reel.id}`}
            className="group relative overflow-hidden rounded-2xl border border-[#E8DBC5] bg-[#1B1615] aspect-[9/14] shadow-xs"
          >
            {reel.thumbnail_url && (
              <Image
                src={reel.thumbnail_url}
                alt={reel.title_en}
                fill
                sizes="(max-width: 768px) 50vw, 190px"
                className="object-cover opacity-85 transition duration-300 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-xs">
              <Play className="h-3.5 w-3.5 fill-white" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-3 text-white">
              <p className="truncate text-[10px] font-semibold text-[#E9C46A]">
                {locale === "ta" ? reel.vendor_name_ta : reel.vendor_name_en}
              </p>
              <h3 className="mt-0.5 line-clamp-2 text-xs font-bold leading-snug">
                {locale === "ta" && reel.title_ta ? reel.title_ta : reel.title_en}
              </h3>
              <div className="mt-2 flex items-center gap-2.5 text-[10px] text-white/80">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3 w-3" />
                  {reel.views_count.toLocaleString("en-IN")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3 w-3" />
                  {reel.likes_count.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
