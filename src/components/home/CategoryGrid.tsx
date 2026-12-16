"use client";

import Link from "next/link";
import {
  Building2,
  Camera,
  Flower2,
  Lamp,
  Music,
  Palette,
  Sparkles,
  UtensilsCrossed,
} from "lucide-react";
import { EVENT_CATEGORIES, type EventCategory } from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const ICON_MAP: Record<EventCategory["iconKey"], React.ComponentType<{ className?: string }>> = {
  building: Building2,
  utensils: UtensilsCrossed,
  camera: Camera,
  sparkles: Sparkles,
  flower: Flower2,
  music: Music,
  palette: Palette,
  lamp: Lamp,
};

const SHORT_LABELS: Record<string, { en: string; ta: string }> = {
  "kalyana-mandapam": { en: "Venues", ta: "மண்டபம்" },
  "catering-virundhu": { en: "Catering", ta: "உணவு" },
  "photography-cinema": { en: "Photo", ta: "புகைப்படம்" },
  "bridal-makeup": { en: "Makeup", ta: "அலங்காரம்" },
  "floral-stage-decor": { en: "Decor", ta: "பூ அலங்காரம்" },
  "nadaswaram-music": { en: "Music", ta: "இசை" },
  "mehandi-sangeet": { en: "Mehendi", ta: "மெஹந்தி" },
  "lighting-sound": { en: "Sound", ta: "ஒலி & ஒளி" },
};

export function CategoryGrid() {
  const { locale } = useLanguage();

  return (
    <section className="rounded-2xl border border-[#E8DBC5] bg-white px-4 py-4 sm:px-5">
      <div className="mb-3">
        <h2 className="text-sm font-bold text-[#1B1615]">
          {locale === "ta" ? "பிரிவுகள்" : "Categories"}
        </h2>
      </div>

      <div className="-mx-1 flex gap-4 overflow-x-auto px-1 pb-1">
        {EVENT_CATEGORIES.map((category) => {
          const Icon = ICON_MAP[category.iconKey];
          return (
            <Link
              key={category.slug}
              href={`/explore?category=${category.slug}`}
              className="group flex w-[76px] shrink-0 flex-col items-center gap-2 text-center"
            >
              <span className="rounded-full bg-gradient-to-tr from-[#C8922A] via-[#7C1D26] to-[#E9C46A] p-[2px] transition group-hover:scale-105">
                <span className="flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-white bg-[#FCF9F2] text-[#7C1D26]">
                  <Icon className="h-6 w-6" />
                </span>
              </span>
              <span className="line-clamp-2 text-[10px] font-medium leading-tight text-[#3F3735] group-hover:text-[#7C1D26]">
                {locale === "ta"
                  ? SHORT_LABELS[category.slug]?.ta ?? category.nameTa
                  : SHORT_LABELS[category.slug]?.en ?? category.nameEn}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
