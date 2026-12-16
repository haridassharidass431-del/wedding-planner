"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Eye, Heart, Play } from "lucide-react";
import { SHOWCASE_REELS } from "@/data/catalogPreview";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function ReelsPreview() {
  const { locale, t } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1B1615] sm:text-3xl">
            {t.sections.reelsTitle}
          </h2>
          <p className="mt-1 text-sm text-[#5F5551]">{t.sections.reelsSubtitle}</p>
        </div>
        <Link
          href="/reels"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#7C1D26] hover:underline"
        >
          <span>{t.sections.viewAllReels}</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {SHOWCASE_REELS.map((reel) => (
          <Link
            key={reel.id}
            href={`/reels?highlight=${reel.id}`}
            className="group relative overflow-hidden rounded-2xl border border-[#E8DBC5] bg-[#1B1615] aspect-[9/14] shadow-sm"
          >
            {reel.thumbnail_url && (
              <Image
                src={reel.thumbnail_url}
                alt={reel.title_en}
                fill
                sizes="(max-width: 768px) 50vw, 25vw"
                className="object-cover opacity-85 transition duration-300 group-hover:scale-105"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
            <div className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-sm">
              <Play className="h-4 w-4 fill-white" />
            </div>
            <div className="absolute inset-x-0 bottom-0 p-4 text-white">
              <p className="text-[11px] font-semibold text-[#E9C46A]">
                {locale === "ta" ? reel.vendor_name_ta : reel.vendor_name_en}
              </p>
              <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug">
                {locale === "ta" && reel.title_ta ? reel.title_ta : reel.title_en}
              </h3>
              <div className="mt-2.5 flex items-center gap-3 text-[11px] text-white/80">
                <span className="inline-flex items-center gap-1">
                  <Eye className="h-3.5 w-3.5" />
                  {reel.views_count.toLocaleString("en-IN")}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Heart className="h-3.5 w-3.5" />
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
