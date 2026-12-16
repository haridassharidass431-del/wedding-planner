"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, ShieldCheck, Sparkles } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function HeroSearch() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("");
  const [category, setCategory] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (district) params.set("district", district);
    if (category) params.set("category", category);
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  return (
    <section className="relative overflow-hidden border-b border-[#E8DBC5] bg-gradient-to-b from-[#FBF4E6] via-[#FCF9F2] to-[#FCF9F2]">
      <div
        className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-[#C8922A]/12 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-0 h-72 w-72 rounded-full bg-[#7C1D26]/8 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-4xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E5CFA2] bg-[#FFF8EB] px-3.5 py-1.5 text-xs font-semibold text-[#7C1D26] shadow-xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C8922A]" />
            <span>{t.hero.badge}</span>
          </div>

          <h1 className="font-display mt-5 text-3xl font-bold tracking-tight text-[#1B1615] sm:text-5xl lg:text-[54px] lg:leading-[1.12]">
            {t.hero.title}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#5F5551] sm:text-base">
            {t.hero.subtitle}
          </p>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="mt-8 rounded-2xl border border-[#DFCDAE] bg-white p-2.5 shadow-lg shadow-[#7C1D26]/5"
          >
            <div className="grid gap-2 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C1D26]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] py-3 pl-10 pr-3 text-sm text-[#1B1615] placeholder:text-[#8A7D77] focus:border-[#7C1D26] focus:outline-none"
                />
              </div>

              <div className="relative md:col-span-3">
                <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8922A]" />
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  aria-label={t.hero.allDistricts}
                  className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] py-3 pl-9 pr-3 text-sm text-[#1B1615] focus:border-[#7C1D26] focus:outline-none"
                >
                  <option value="">{t.hero.allDistricts}</option>
                  {TAMIL_NADU_DISTRICTS.map((d) => (
                    <option key={d.slug} value={d.slug}>
                      {locale === "ta" ? d.nameTa : d.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  aria-label={t.hero.allCategories}
                  className="w-full rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] px-3 py-3 text-sm text-[#1B1615] focus:border-[#7C1D26] focus:outline-none"
                >
                  <option value="">{t.hero.allCategories}</option>
                  {EVENT_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {locale === "ta" ? c.nameTa : c.nameEn}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  className="w-full rounded-xl bg-[#7C1D26] px-4 py-3 text-sm font-semibold text-white shadow-xs hover:bg-[#581219] transition"
                >
                  {t.hero.searchCta}
                </button>
              </div>
            </div>
          </form>

          <div className="mt-4 inline-flex items-center gap-2 text-xs text-[#5F5551]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2B6E4F]" />
            <span>{t.hero.browseGuestNote}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
