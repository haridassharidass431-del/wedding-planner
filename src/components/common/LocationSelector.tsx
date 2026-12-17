"use client";

import { useState } from "react";
import { MapPin, Search } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import {
  findLocationByPinCode,
  SUPPORTED_STATES,
  TAMIL_NADU_TOWNS,
} from "@/lib/constants/locations";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export interface LocationSelectionValue {
  state: string;
  district: string;
  town: string;
  locality: string;
  pinCode: string;
}

export function LocationSelector({
  value,
  onChange,
  compact = false,
}: {
  value: LocationSelectionValue;
  onChange: (next: LocationSelectionValue) => void;
  compact?: boolean;
}) {
  const { locale } = useLanguage();
  const [pinMsg, setPinMsg] = useState<string | null>(null);

  const townsForDistrict = TAMIL_NADU_TOWNS.filter(
    (t) => t.districtSlug === value.district
  );
  const selectedTownObj = townsForDistrict.find(
    (t) => t.townEn === value.town
  );
  const localitiesForTown = selectedTownObj?.localities ?? [];

  function handlePinChange(rawPin: string) {
    const clean = rawPin.replace(/[^0-9]/g, "").slice(0, 6);
    setPinMsg(null);
    if (clean.length === 6) {
      const match = findLocationByPinCode(clean);
      if (match) {
        onChange({
          state: "Tamil Nadu",
          district: match.districtSlug,
          town: match.townEn,
          locality: match.localityEn,
          pinCode: clean,
        });
        setPinMsg(
          locale === "ta"
            ? `கண்டறியப்பட்டது: ${match.townEn}`
            : `Matched: ${match.localityEn}, ${match.townEn}`
        );
        return;
      }
    }
    onChange({ ...value, pinCode: clean });
  }

  return (
    <div className={compact ? "space-y-2.5" : "space-y-3"}>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
        {/* State */}
        <div>
          <label className="block text-[11px] font-semibold text-[#5E524C] mb-1">
            {locale === "ta" ? "மாநிலம்" : "State"}
          </label>
          <select
            value={value.state}
            onChange={(e) =>
              onChange({
                ...value,
                state: e.target.value,
                district: "",
                town: "",
                locality: "",
              })
            }
            className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
          >
            {SUPPORTED_STATES.map((s) => (
              <option
                key={s.slug}
                value={s.nameEn}
                disabled={!s.isActiveLaunch}
              >
                {locale === "ta" ? s.nameTa : s.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* District */}
        <div>
          <label className="block text-[11px] font-semibold text-[#5E524C] mb-1">
            {locale === "ta" ? "மாவட்டம் (38)" : "District"}
          </label>
          <select
            value={value.district}
            onChange={(e) =>
              onChange({
                ...value,
                district: e.target.value,
                town: "",
                locality: "",
              })
            }
            className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
          >
            <option value="">
              {locale === "ta" ? "அனைத்து மாவட்டங்கள்" : "All TN Districts"}
            </option>
            {TAMIL_NADU_DISTRICTS.map((d) => (
              <option key={d.slug} value={d.slug}>
                {locale === "ta" ? d.nameTa : d.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* City / Town */}
        <div>
          <label className="block text-[11px] font-semibold text-[#5E524C] mb-1">
            {locale === "ta" ? "நகரம் / ஊர்" : "City / Town"}
          </label>
          {townsForDistrict.length > 0 ? (
            <select
              value={value.town}
              onChange={(e) =>
                onChange({
                  ...value,
                  town: e.target.value,
                  locality: "",
                })
              }
              className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
            >
              <option value="">
                {locale === "ta" ? "அனைத்து ஊர்கள்" : "All Towns"}
              </option>
              {townsForDistrict.map((t) => (
                <option key={t.townEn} value={t.townEn}>
                  {locale === "ta" ? t.townTa : t.townEn}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={value.town}
              onChange={(e) => onChange({ ...value, town: e.target.value })}
              placeholder={locale === "ta" ? "நகரம் / ஊர்" : "Enter city or town"}
              className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
            />
          )}
        </div>

        {/* Area / Locality */}
        <div>
          <label className="block text-[11px] font-semibold text-[#5E524C] mb-1">
            {locale === "ta" ? "பகுதி" : "Area / Locality"}
          </label>
          {localitiesForTown.length > 0 ? (
            <select
              value={value.locality}
              onChange={(e) => {
                const chosen = localitiesForTown.find(
                  (l) => l.nameEn === e.target.value
                );
                onChange({
                  ...value,
                  locality: e.target.value,
                  pinCode: chosen?.pinCode ?? value.pinCode,
                });
              }}
              className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
            >
              <option value="">
                {locale === "ta" ? "அனைத்து பகுதிகள்" : "All Localities"}
              </option>
              {localitiesForTown.map((l) => (
                <option key={l.nameEn} value={l.nameEn}>
                  {locale === "ta" ? l.nameTa : l.nameEn}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={value.locality}
              onChange={(e) => onChange({ ...value, locality: e.target.value })}
              placeholder={locale === "ta" ? "பகுதி பெயர்" : "Area / Locality"}
              className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm text-[#29221E]"
            />
          )}
        </div>

        {/* PIN Code */}
        <div>
          <label className="block text-[11px] font-semibold text-[#5E524C] mb-1">
            {locale === "ta" ? "அஞ்சல் குறியீடு (PIN)" : "PIN Code"}
          </label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8B1428]" />
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={value.pinCode}
              onChange={(e) => handlePinChange(e.target.value)}
              placeholder="e.g. 610001"
              className="min-h-[42px] w-full rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] pl-8 pr-2.5 py-2 text-xs sm:text-sm text-[#29221E]"
            />
          </div>
        </div>
      </div>

      {pinMsg && (
        <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
          <MapPin className="h-3 w-3" />
          <span>{pinMsg}</span>
        </p>
      )}
    </div>
  );
}
