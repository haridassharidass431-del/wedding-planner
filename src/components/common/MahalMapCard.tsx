"use client";

import Link from "next/link";
import { Compass, ExternalLink, MapPin, Navigation } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function MahalMapCard({
  businessName,
  address,
  district,
  townCity,
  locality,
  pinCode,
  googleMapsUrl,
  latitude,
  longitude,
}: {
  businessName: string;
  address?: string | null;
  district: string;
  townCity?: string | null;
  locality?: string | null;
  pinCode?: string | null;
  googleMapsUrl?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}) {
  const { locale } = useLanguage();

  const hasExactCoords =
    typeof latitude === "number" &&
    typeof longitude === "number" &&
    !Number.isNaN(latitude) &&
    !Number.isNaN(longitude);

  const directionsHref = googleMapsUrl
    ? googleMapsUrl
    : hasExactCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`
    : address
    ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${businessName}, ${address}, Tamil Nadu`
      )}`
    : null;

  // OpenStreetMap static embed only when exact verified coordinates exist — never invent fake coordinates.
  const osmEmbedUrl = hasExactCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.01},${
        latitude - 0.01
      },${longitude + 0.01},${latitude + 0.01}&layer=mapnik&marker=${latitude},${longitude}`
    : null;

  return (
    <section className="rounded-3xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 space-y-4 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MapPin className="h-5 w-5 text-[#8B1428]" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#29221E]">
            {locale === "ta" ? "இடம் & வழிகாட்டி வரைபடம்" : "Location & Directions"}
          </h2>
        </div>

        <Link
          href={`/explore?district=${encodeURIComponent(district)}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B1428] hover:underline"
        >
          <Compass className="h-3.5 w-3.5" />
          <span>
            {locale === "ta" ? "அருகிலுள்ள மஹால்கள்" : "Find Nearby Mahals"}
          </span>
        </Link>
      </div>

      <div className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4 text-xs space-y-1">
        <p className="font-bold text-[#29221E]">{businessName}</p>
        <p className="text-[#5E524C]">
          {address ||
            [locality, townCity, district, "Tamil Nadu", pinCode]
              .filter(Boolean)
              .join(", ")}
        </p>
        <p className="text-[11px] text-[#8A7D77]">
          {[
            townCity,
            district,
            "Tamil Nadu",
            pinCode ? `PIN: ${pinCode}` : null,
          ]
            .filter(Boolean)
            .join(" • ")}
        </p>
      </div>

      {osmEmbedUrl ? (
        <div className="overflow-hidden rounded-2xl border border-[#C9A24A]/35 bg-slate-100">
          <iframe
            title={`${businessName} location map`}
            src={osmEmbedUrl}
            className="h-56 w-full border-0"
            loading="lazy"
          />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-[#FFF8EC] p-4 text-xs text-[#5E524C]">
          {locale === "ta"
            ? "துல்லியமான வரைபடக் குறியீடு இன்னும் சேர்க்கப்படவில்லை; கீழே உள்ள Google Maps பொத்தான் மூலம் முகவரியைத் தேடலாம்."
            : "Exact GPS coordinates have not been pinned by the vendor yet. Use Google Maps below to search the verified street address."}
        </div>
      )}

      {directionsHref && (
        <a
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E0F1F] transition"
        >
          <Navigation className="h-4 w-4" />
          <span>
            {locale === "ta"
              ? "Google Maps-இல் வழி காண்க"
              : "Open Directions in Google Maps"}
          </span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      )}
    </section>
  );
}
