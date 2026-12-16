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

export function CategoryGrid() {
  const { locale, t } = useLanguage();

  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#1B1615] sm:text-3xl">
            {t.sections.categoriesTitle}
          </h2>
          <p className="mt-1 text-sm text-[#5F5551]">
            {t.sections.categoriesSubtitle}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {EVENT_CATEGORIES.map((category) => {
          const Icon = ICON_MAP[category.iconKey];
          return (
            <Link
              key={category.slug}
              href={`/explore?category=${category.slug}`}
              className="group rounded-2xl border border-[#E8DBC5] bg-white p-5 transition hover:-translate-y-0.5 hover:border-[#C8922A] hover:shadow-md"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#FBF4E6] text-[#7C1D26] group-hover:bg-[#7C1D26] group-hover:text-white transition">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1B1615] group-hover:text-[#7C1D26] transition">
                {locale === "ta" ? category.nameTa : category.nameEn}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5F5551]">
                {locale === "ta" ? category.summaryTa : category.summaryEn}
              </p>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
