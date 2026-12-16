"use client";

import { Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function LanguageSwitcher() {
  const { locale, setLocale } = useLanguage();

  return (
    <div
      className="inline-flex items-center rounded-full border border-[#DFCDAE] bg-white p-0.5 shadow-xs"
      role="group"
      aria-label="Language switcher"
    >
      <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#7C1D26]" aria-hidden="true" />
      <button
        type="button"
        onClick={() => setLocale("en")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          locale === "en"
            ? "bg-[#7C1D26] text-white"
            : "text-[#5F5551] hover:text-[#1B1615]"
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => setLocale("ta")}
        className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
          locale === "ta"
            ? "bg-[#7C1D26] text-white"
            : "text-[#5F5551] hover:text-[#1B1615]"
        }`}
      >
        தமிழ்
      </button>
    </div>
  );
}
