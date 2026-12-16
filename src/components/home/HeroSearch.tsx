"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function HeroSearch() {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [query, setQuery] = useState("");
  const [district, setDistrict] = useState("thiruvarur");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (district) params.set("district", district);
    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  return (
    <section className="rounded-2xl border border-[#E8DBC5] bg-white p-3 shadow-xs sm:p-4">
      <form
        onSubmit={handleSearch}
        className="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_170px_auto]"
      >
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C1D26]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.hero.searchPlaceholder}
            className="w-full rounded-xl border border-[#EFE5D5] bg-white py-3 pl-9 pr-3 text-sm text-[#1B1615] placeholder:text-[#8A7D77] focus:border-[#7C1D26] focus:outline-none"
          />
        </div>

        <div className="relative">
          <MapPin className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#C8922A]" />
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            aria-label={t.hero.allDistricts}
            className="w-full rounded-xl border border-[#EFE5D5] bg-white py-3 pl-8 pr-2 text-xs text-[#1B1615] focus:border-[#7C1D26] focus:outline-none sm:text-sm"
          >
            <option value="">{t.hero.allDistricts}</option>
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.slug} value={d.slug}>
                {locale === "ta" ? d.nameTa : d.nameEn}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="rounded-xl bg-[#7C1D26] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#581219]"
        >
          {t.hero.searchCta}
        </button>
      </form>
    </section>
  );
}
