"use client";

import Link from "next/link";
import {
  Baby,
  Briefcase,
  Building2,
  Cake,
  Camera,
  Flower2,
  Gem,
  HeartHandshake,
  Lamp,
  Music,
  Palette,
  PartyPopper,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import {
  EVENT_CATEGORIES,
  EVENT_OCCASIONS,
  type EventCategory,
} from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERVICE_ICON_MAP: Record<
  EventCategory["iconKey"],
  React.ComponentType<{ className?: string }>
> = {
  building: Building2,
  utensils: UtensilsCrossed,
  camera: Camera,
  sparkles: Sparkles,
  flower: Flower2,
  music: Music,
  palette: Palette,
  lamp: Lamp,
};

const OCCASION_ICON_MAP: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  wedding: HeartHandshake,
  reception: Sparkles,
  engagement: Gem,
  birthday: Cake,
  "baby-shower": Baby,
  corporate: Briefcase,
  "other-functions": PartyPopper,
};

const SHORT_LABELS: Record<string, { en: string; ta: string }> = {
  "kalyana-mandapam": { en: "Marriage Halls", ta: "மண்டபம்" },
  "catering-virundhu": { en: "Catering", ta: "உணவு" },
  "photography-cinema": { en: "Photo & Video", ta: "புகைப்படம்" },
  "bridal-makeup": { en: "Makeup", ta: "அலங்காரம்" },
  "floral-stage-decor": { en: "Stage Decor", ta: "பூ அலங்காரம்" },
  "nadaswaram-music": { en: "Music", ta: "இசை" },
  "mehandi-sangeet": { en: "Mehendi", ta: "மெஹந்தி" },
  "lighting-sound": { en: "Sound & Light", ta: "ஒலி & ஒளி" },
};

export function CategoryGrid() {
  const { locale, t } = useLanguage();

  return (
    <section className="mt-6 space-y-4">
      {/* 7 Event Categories */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-bold text-[#29221E]">
              {t.sections.occasionsTitle}
            </h2>
            <p className="text-xs text-[#5E524C]">{t.sections.categoriesSubtitle}</p>
          </div>
          <Link
            href="/explore"
            className="shrink-0 text-xs font-semibold text-[#8B1428] hover:underline"
          >
            {t.sections.viewAllVendors}
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7">
          {EVENT_OCCASIONS.map((occ) => {
            const Icon = OCCASION_ICON_MAP[occ.slug] ?? PartyPopper;
            return (
              <Link
                key={occ.slug}
                href={`/explore?q=${encodeURIComponent(occ.nameEn)}`}
                className="group flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC]/70 p-3 text-center transition hover:border-[#C9A24A] hover:bg-[#FFF8EC]/60"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B1428] text-[#C9A24A] transition group-hover:bg-[#8B1428] group-hover:text-white">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                <span className="line-clamp-2 text-xs font-semibold text-[#29221E] group-hover:text-[#8B1428]">
                  {locale === "ta" ? occ.nameTa : occ.nameEn}
                </span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Vendor Service Categories */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white px-4 py-4 shadow-xs sm:px-5">
        <h2 className="mb-3 text-sm font-bold text-[#29221E]">
          {locale === "ta" ? "சேவை பிரிவுகள்" : "Service Categories"}
        </h2>
        <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
          {EVENT_CATEGORIES.map((category) => {
            const Icon = SERVICE_ICON_MAP[category.iconKey];
            return (
              <Link
                key={category.slug}
                href={`/explore?category=${category.slug}`}
                className="group flex w-[80px] shrink-0 flex-col items-center gap-2 text-center"
              >
                <span className="rounded-full bg-gradient-to-tr from-[#C9A24A] via-[#8B1428] to-[#C9A24A] p-[2px] transition group-hover:scale-105">
                  <span className="flex h-[58px] w-[58px] items-center justify-center rounded-full border-2 border-white bg-[#FFF8EC] text-[#8B1428]">
                    <Icon className="h-5.5 w-5.5" />
                  </span>
                </span>
                <span className="line-clamp-2 text-[11px] font-medium leading-tight text-[#29221E] group-hover:text-[#8B1428]">
                  {locale === "ta"
                    ? SHORT_LABELS[category.slug]?.ta ?? category.nameTa
                    : SHORT_LABELS[category.slug]?.en ?? category.nameEn}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
