"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search, Sparkles } from "lucide-react";
import { EVENT_CATEGORIES, EVENT_OCCASIONS } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const QUICK_DISTRICTS = ["thiruvarur", "thanjavur", "chennai", "coimbatore", "madurai"];

export function HeroSearch() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("thiruvarur");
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
    <section className="rounded-3xl border border-slate-800 bg-gradient-to-br from-[#8B1428] via-[#6E0F1F] to-[#3B0A14] p-5 text-white shadow-lg sm:p-7">
      <div className="inline-flex items-center gap-2 rounded-full border border-[#C9A24A]/40 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#C9A24A] backdrop-blur-xs">
        <Sparkles className="h-3.5 w-3.5 text-[#C9A24A]" />
        <span>{t.hero.badge}</span>
      </div>

      <h1 className="font-display mt-3 text-2xl font-bold leading-tight tracking-tight text-white sm:text-4xl">
        {t.hero.title}
      </h1>

      <p className="mt-2 max-w-2xl text-xs leading-relaxed text-slate-200 sm:text-sm">
        {t.hero.subtitle}
      </p>

      {/* One-Tap Tamil Nadu Location Selection */}
      <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
        <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold text-[#C9A24A]">
          <MapPin className="h-3.5 w-3.5" />
          {locale === "ta" ? "ஊர்:" : "Location:"}
        </span>
        <button
          type="button"
          onClick={() => setDistrict("")}
          className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
            district === ""
              ? "bg-[#C9A24A] text-[#29221E]"
              : "border border-white/20 bg-white/10 text-white hover:bg-white/20"
          }`}
        >
          {locale === "ta" ? "அனைத்து தமிழ்நாடு" : "All Tamil Nadu"}
        </button>
        {QUICK_DISTRICTS.map((slug) => {
          const d = TAMIL_NADU_DISTRICTS.find((item) => item.slug === slug);
          if (!d) return null;
          const active = district === slug;
          return (
            <button
              key={slug}
              type="button"
              onClick={() => setDistrict(slug)}
              className={`min-h-[38px] shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold transition ${
                active
                  ? "bg-violet-600 text-white ring-1 ring-[#D4AF37]"
                  : "border border-white/20 bg-white/10 text-slate-100 hover:bg-white/20"
              }`}
            >
              {locale === "ta" ? d.nameTa.split(" ")[0] : d.nameEn.split(" ")[0]}
            </button>
          );
        })}
      </div>

      {/* Main Search Box */}
      <form
        onSubmit={handleSearch}
        className="mt-3 rounded-2xl border border-white/15 bg-white p-2 text-[#29221E] shadow-md"
      >
        <div className="grid gap-2 sm:grid-cols-12">
          <div className="relative sm:col-span-5">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8B1428]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="min-h-[46px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] py-2.5 pl-9 pr-3 text-sm text-[#29221E] placeholder:text-slate-400 focus:border-[#8B1428] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="sm:col-span-3">
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              aria-label={t.hero.allDistricts}
              className="min-h-[46px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2.5 text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            >
              <option value="">{t.hero.allDistricts}</option>
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {locale === "ta" ? d.nameTa : d.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label={t.hero.allCategories}
              className="min-h-[46px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-2.5 py-2.5 text-sm text-[#29221E] focus:border-[#8B1428] focus:bg-white focus:outline-none"
            >
              <option value="">{t.hero.allCategories}</option>
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {locale === "ta" ? c.nameTa : c.nameEn}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <button
              type="submit"
              className="min-h-[46px] w-full rounded-xl bg-[#8B1428] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#6E0F1F]"
            >
              {t.hero.searchCta}
            </button>
          </div>
        </div>
      </form>

      {/* Occasion Quick Chips */}
      <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
        {EVENT_OCCASIONS.map((occ) => (
          <button
            key={occ.slug}
            type="button"
            onClick={() =>
              router.push(
                `/explore?q=${encodeURIComponent(occ.nameEn)}${
                  district ? `&district=${encodeURIComponent(district)}` : ""
                }`
              )
            }
            className="min-h-[36px] shrink-0 rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-medium text-slate-100 transition hover:border-[#C9A24A] hover:bg-white/20"
          >
            {locale === "ta" ? occ.nameTa : occ.nameEn}
          </button>
        ))}
      </div>
    </section>
  );
}
