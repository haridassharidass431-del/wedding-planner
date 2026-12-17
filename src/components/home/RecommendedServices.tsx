"use client";

import Link from "next/link";
import { ArrowRight, MapPin, PackageCheck } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";

export interface RecommendedServiceItem {
  id: string;
  title_en: string;
  title_ta: string | null;
  price_inr: number;
  price_unit: string;
  vendorSlug: string;
  vendorNameEn: string;
  vendorNameTa: string | null;
  district: string;
  townCity: string | null;
}

export function RecommendedServices({
  services,
}: {
  services: RecommendedServiceItem[];
}) {
  const { locale, t } = useLanguage();

  return (
    <section className="mt-8">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#29221E] sm:text-xl">
            {t.sections.recommendedServicesTitle}
          </h2>
          <p className="mt-0.5 text-xs text-[#5E524C]">
            {t.sections.recommendedServicesSubtitle}
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 text-xs font-semibold text-[#8B1428] hover:underline"
        >
          <span>{t.sections.viewAllVendors}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {services.length === 0 ? (
        <EmptyState
          icon={PackageCheck}
          title={
            locale === "ta"
              ? "சேவை தொகுப்புகள் இன்னும் வெளியிடப்படவில்லை"
              : "No service packages published yet"
          }
          description={
            locale === "ta"
              ? "விற்பனையாளர்கள் சேர்த்த உண்மையான INR விலை தொகுப்புகள் இங்கே காண்பிக்கப்படும்."
              : "Verified INR packages published by approved vendors will appear here — we never display placeholder prices."
          }
          actionLabel={locale === "ta" ? "விற்பனையாளர்களைத் தேடுக" : "Discover Vendors"}
          actionHref="/explore"
        />
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((service) => {
            const distObj = TAMIL_NADU_DISTRICTS.find(
              (d) => d.slug === service.district
            );
            const distLabel = distObj
              ? locale === "ta"
                ? distObj.nameTa
                : distObj.nameEn
              : service.district;

            return (
              <div
                key={service.id}
                className="flex flex-col justify-between rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs transition hover:border-violet-300 hover:shadow-md"
              >
                <div>
                  <h3 className="text-sm font-bold text-[#29221E] line-clamp-1">
                    {locale === "ta" && service.title_ta
                      ? service.title_ta
                      : service.title_en}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#8B1428] line-clamp-1">
                    {locale === "ta" && service.vendorNameTa
                      ? service.vendorNameTa
                      : service.vendorNameEn}
                  </p>
                  <p className="mt-1.5 flex items-center gap-1 text-[11px] text-[#5E524C]">
                    <MapPin className="h-3.5 w-3.5 shrink-0 text-[#8B1428]" />
                    <span className="truncate">
                      {service.townCity ? `${service.townCity}, ` : ""}
                      {distLabel}
                    </span>
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                  <div>
                    <p className="text-sm font-bold text-[#29221E]">
                      {formatINR(service.price_inr)}
                    </p>
                    <p className="text-[10px] text-[#5E524C]">
                      {service.price_unit.replaceAll("_", " ")}
                    </p>
                  </div>

                  <Link
                    href={`/vendors/${service.vendorSlug}#book`}
                    className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#8B1428] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#6E0F1F]"
                  >
                    {locale === "ta" ? "முன்பதிவு" : "Book"}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
