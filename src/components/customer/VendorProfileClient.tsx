"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  AlertTriangle,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  Heart,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Star,
  Users,
} from "lucide-react";
import { MahalImagePlaceholder } from "@/components/common/MahalImagePlaceholder";
import { MahalMapCard } from "@/components/common/MahalMapCard";
import { EVENT_OCCASIONS } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { MAHAL_FACILITIES } from "@/lib/constants/locations";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate } from "@/lib/utils/format";
import type {
  ServicePackageItem,
  VendorServiceItem,
  VendorSummary,
} from "@/types/domain";

export function VendorProfileClient({
  vendor,
  services,
  packages,
  galleryUrls,
  unavailableDates,
  reviews,
  initialFavorited,
  isAuthenticated,
  isDualVerified,
}: {
  vendor: VendorSummary;
  services: VendorServiceItem[];
  packages: ServicePackageItem[];
  galleryUrls: string[];
  unavailableDates: string[];
  reviews: {
    id: string;
    rating: number;
    comment_en: string | null;
    comment_ta: string | null;
    vendor_reply: string | null;
    created_at: string;
  }[];
  initialFavorited: boolean;
  isAuthenticated: boolean;
  isDualVerified: boolean;
}) {
  const { locale, t } = useLanguage();
  const [favorited, setFavorited] = useState(initialFavorited);
  const [favMsg, setFavMsg] = useState<string | null>(null);
  const [activeImage, setActiveImage] = useState<string | null>(
    vendor.cover_image_url ?? galleryUrls[0] ?? null
  );

  // Step-by-step booking wizard (1: Package, 2: Date & Event, 3: Review & Confirm)
  const [bookingStep, setBookingStep] = useState<1 | 2 | 3>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? ""
  );
  const [selectedPackageId, setSelectedPackageId] = useState<string>(
    packages[0]?.id ?? ""
  );
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState(EVENT_OCCASIONS[0].nameEn);
  const [guestCount, setGuestCount] = useState("250");
  const [notes, setNotes] = useState("");
  const [bookingMessage, setBookingMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const selectedPackage = packages.find((p) => p.id === selectedPackageId);
  const selectedService = services.find((s) => s.id === selectedServiceId);
  const activePriceInr =
    selectedPackage?.price_inr ??
    selectedService?.price_inr ??
    vendor.starting_price_inr;
  const activeLabel =
    (locale === "ta"
      ? selectedPackage?.package_name_ta ?? selectedService?.title_ta
      : selectedPackage?.package_name_en ?? selectedService?.title_en) ??
    (locale === "ta" ? "அடிப்படை தொகுப்பு" : "Standard Event Package");

  const isDateUnavailable = Boolean(
    eventDate && unavailableDates.includes(eventDate)
  );

  const districtObj = TAMIL_NADU_DISTRICTS.find(
    (d) => d.slug === vendor.district
  );
  const districtLabel = districtObj
    ? locale === "ta"
      ? districtObj.nameTa
      : districtObj.nameEn
    : vendor.district;

  const allPhotos = Array.from(
    new Set(
      [vendor.cover_image_url, ...galleryUrls].filter((u): u is string =>
        Boolean(u)
      )
    )
  );

  async function handleToggleFavorite() {
    setFavMsg(null);
    const method = favorited ? "DELETE" : "POST";
    const url = favorited
      ? `/api/favorites?vendorId=${encodeURIComponent(vendor.id)}`
      : "/api/favorites";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: favorited ? undefined : JSON.stringify({ vendorId: vendor.id }),
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setFavMsg(
        data.error ??
          (locale === "ta"
            ? "சேமிக்க உள்நுழையவும்."
            : "Sign in to save favorite vendors.")
      );
      return;
    }
    setFavorited((prev) => !prev);
  }

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (isDateUnavailable) return;
    setSubmitting(true);
    setBookingMessage(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: vendor.id,
          serviceId: selectedPackageId ? null : selectedServiceId || null,
          packageId: selectedPackageId || null,
          eventDate,
          eventType,
          district: vendor.district,
          guestCount: Number(guestCount) || null,
          customerNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingMessage({
          type: "error",
          text: data.error ?? "Unable to submit booking.",
        });
      } else {
        setBookingMessage({
          type: "success",
          text:
            locale === "ta"
              ? `முன்பதிவு கோரிக்கை அனுப்பப்பட்டது! எண்: ${data.booking.booking_reference}`
              : `Booking request sent! Reference: ${data.booking.booking_reference}`,
        });
      }
    } catch {
      setBookingMessage({
        type: "error",
        text: "Network error while creating booking.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between text-xs text-[#5E524C]">
        <Link href="/explore" className="hover:text-[#8B1428] font-semibold">
          ← {locale === "ta" ? "விற்பனையாளர்களுக்குத் திரும்பு" : "Back to Explore"}
        </Link>
        <button
          type="button"
          onClick={handleToggleFavorite}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C9A24A]/35 bg-white px-4 py-1.5 text-xs font-semibold text-[#29221E] hover:border-[#8B1428]"
        >
          <Heart
            className={`h-4 w-4 ${
              favorited ? "fill-rose-600 text-rose-600" : "text-[#8B1428]"
            }`}
          />
          <span>
            {favorited ? t.vendorCard.savedFavorite : t.vendorCard.saveFavorite}
          </span>
        </button>
      </div>

      {favMsg && (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          {favMsg}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Photos, Capacity/Facilities, Map, Packages, Reviews */}
        <div className="lg:col-span-7 space-y-6">
          <div className="overflow-hidden rounded-3xl border border-[#C9A24A]/35 bg-white shadow-xs">
            <div className="relative h-60 sm:h-72 w-full bg-slate-100">
              {activeImage ? (
                <Image
                  src={activeImage}
                  alt={vendor.business_name_en}
                  fill
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              ) : (
                <MahalImagePlaceholder
                  title={
                    locale === "ta" && vendor.business_name_ta
                      ? vendor.business_name_ta
                      : vendor.business_name_en
                  }
                />
              )}
              <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#8B1428]/90 px-3 py-1 text-xs font-semibold text-[#C9A24A]">
                <BadgeCheck className="h-4 w-4 text-[#C9A24A]" />
                <span>{t.vendorCard.verifiedBadge}</span>
              </div>
            </div>

            {allPhotos.length > 1 && (
              <div className="flex gap-2 overflow-x-auto border-b border-slate-100 bg-[#FFF8EC] p-3">
                {allPhotos.map((url, idx) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => setActiveImage(url)}
                    className={`relative h-14 w-20 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      activeImage === url
                        ? "border-violet-700"
                        : "border-transparent opacity-80 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={url}
                      alt={`${vendor.business_name_en} photo ${idx + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#29221E] sm:text-3xl">
                    {locale === "ta" && vendor.business_name_ta
                      ? vendor.business_name_ta
                      : vendor.business_name_en}
                  </h1>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs sm:text-sm text-[#5E524C]">
                    <MapPin className="h-4 w-4 text-[#8B1428]" />
                    <span>
                      {[
                        vendor.locality || vendor.town_city || vendor.city_area,
                        districtLabel,
                        vendor.state ?? "Tamil Nadu",
                        vendor.pin_code,
                      ]
                        .filter(Boolean)
                        .join(" • ")}
                    </span>
                  </p>
                </div>

                {vendor.average_rating ? (
                  <div className="flex items-center gap-1.5 rounded-xl bg-[#8B1428] px-3 py-1.5 text-sm font-bold text-[#C9A24A]">
                    <Star className="h-4 w-4 fill-[#C9A24A] text-[#C9A24A]" />
                    <span>{vendor.average_rating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-slate-300">
                      ({vendor.review_count ?? reviews.length})
                    </span>
                  </div>
                ) : null}
              </div>

              <p className="text-xs sm:text-sm leading-relaxed text-[#29221E]">
                {locale === "ta" && vendor.description_ta
                  ? vendor.description_ta
                  : vendor.description_en}
              </p>

              {/* Capacity & Facilities */}
              {(vendor.capacity_seating ||
                vendor.capacity_dining ||
                (vendor.facilities && vendor.facilities.length > 0)) && (
                <div className="border-t border-slate-100 pt-4 space-y-3">
                  {(vendor.capacity_seating || vendor.capacity_dining) && (
                    <div className="flex flex-wrap gap-3 text-xs">
                      {vendor.capacity_seating && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF8EC] border border-[#C9A24A]/35 px-3 py-1.5 font-semibold text-[#29221E]">
                          <Users className="h-3.5 w-3.5 text-[#8B1428]" />
                          <span>
                            {locale === "ta"
                              ? `அரங்கு: ${vendor.capacity_seating} இருக்கைகள்`
                              : `Hall Seating: ${vendor.capacity_seating}`}
                          </span>
                        </span>
                      )}
                      {vendor.capacity_dining && (
                        <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#FFF8EC] border border-[#C9A24A]/35 px-3 py-1.5 font-semibold text-[#29221E]">
                          <span>
                            {locale === "ta"
                              ? `உணவுக்கூடம்: ${vendor.capacity_dining} நபர்கள்`
                              : `Dining Capacity: ${vendor.capacity_dining}`}
                          </span>
                        </span>
                      )}
                    </div>
                  )}

                  {vendor.facilities && vendor.facilities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {vendor.facilities.map((facId) => {
                        const fac = MAHAL_FACILITIES.find((f) => f.id === facId);
                        return (
                          <span
                            key={facId}
                            className="rounded-full border border-[#C9A24A]/45 bg-[#FFF8EC] px-2.5 py-1 text-[11px] font-medium text-[#6E0F1F]"
                          >
                            {fac ? (locale === "ta" ? fac.ta : fac.en) : facId}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {/* Verified Contact Info (when present) */}
              {(vendor.contact_mobile || vendor.contact_email) && (
                <div className="border-t border-slate-100 pt-3 flex flex-wrap gap-4 text-xs text-[#29221E]">
                  {vendor.contact_mobile && (
                    <span className="inline-flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#8B1428]" />
                      <span>{vendor.contact_mobile}</span>
                    </span>
                  )}
                  {vendor.contact_email && (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#C9A24A]" />
                      <span>{vendor.contact_email}</span>
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Map & Directions */}
          <MahalMapCard
            businessName={
              locale === "ta" && vendor.business_name_ta
                ? vendor.business_name_ta
                : vendor.business_name_en
            }
            address={vendor.address}
            district={districtLabel}
            townCity={vendor.town_city}
            locality={vendor.locality}
            pinCode={vendor.pin_code}
            googleMapsUrl={vendor.google_maps_url}
            latitude={vendor.latitude}
            longitude={vendor.longitude}
          />

          {/* Services & Packages */}
          <section className="rounded-3xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#29221E]">
              {locale === "ta"
                ? "தெளிவான INR கட்டணங்கள்"
                : "Clear Services & INR Pricing"}
            </h2>
            <div className="mt-4 space-y-3">
              {packages.map((pkg) => (
                <div
                  key={pkg.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4"
                >
                  <div>
                    <h3 className="text-sm font-bold text-[#29221E]">
                      {locale === "ta" && pkg.package_name_ta
                        ? pkg.package_name_ta
                        : pkg.package_name_en}
                    </h3>
                    {pkg.inclusions.length > 0 && (
                      <p className="mt-1 text-xs text-[#5E524C]">
                        {pkg.inclusions.join(" • ")}
                      </p>
                    )}
                  </div>
                  <p className="text-base font-bold text-[#8B1428]">
                    {formatINR(pkg.price_inr)}
                  </p>
                </div>
              ))}

              {services.length > 0 ? (
                services.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#29221E]">
                        {locale === "ta" && srv.title_ta
                          ? srv.title_ta
                          : srv.title_en}
                      </h3>
                      {srv.description_en && (
                        <p className="mt-1 text-xs text-[#5E524C]">
                          {locale === "ta" && srv.description_ta
                            ? srv.description_ta
                            : srv.description_en}
                        </p>
                      )}
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-base font-bold text-[#8B1428]">
                        {formatINR(srv.price_inr)}
                      </p>
                      <p className="text-[11px] text-[#5E524C]">
                        {srv.price_unit.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                ))
              ) : packages.length === 0 ? (
                <div className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#29221E]">
                      {locale === "ta"
                        ? "அடிப்படை நிகழ்வு தொகுப்பு"
                        : "Standard Event Package"}
                    </h3>
                    <p className="text-xs text-[#5E524C]">
                      {locale === "ta"
                        ? "நிகழ்வு தேவைக்கேற்ப தெளிவான கட்டணம்"
                        : "Transparent base package for your celebration"}
                    </p>
                  </div>
                  <p className="text-base font-bold text-[#8B1428]">
                    {vendor.starting_price_inr > 0
                      ? formatINR(vendor.starting_price_inr)
                      : locale === "ta"
                      ? "விலை கேட்கவும்"
                      : "On Enquiry"}
                  </p>
                </div>
              ) : null}
            </div>
          </section>

          {/* Reviews */}
          <section className="rounded-3xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 shadow-xs">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#29221E]">
              {locale === "ta" ? "வாடிக்கையாளர் மதிப்பீடுகள்" : "Verified Customer Reviews"}
            </h2>
            {reviews.length === 0 ? (
              <p className="mt-2 text-xs text-[#5E524C]">
                {locale === "ta"
                  ? "நிறைவடைந்த முன்பதிவுகளுக்குப் பிறகு வாடிக்கையாளர் மதிப்பீடுகள் இங்கே தோன்றும்."
                  : "Verified customer reviews appear here once bookings are completed."}
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-[#29221E]">
                        ★ {rev.rating}/5
                      </span>
                      <span className="text-[#5E524C]">
                        {formatISTDate(rev.created_at, locale)}
                      </span>
                    </div>
                    <p className="text-xs text-[#29221E]">
                      {locale === "ta" && rev.comment_ta
                        ? rev.comment_ta
                        : rev.comment_en}
                    </p>
                    {rev.vendor_reply && (
                      <p className="rounded-lg bg-white p-2 text-[11px] text-[#5E524C]">
                        <strong className="text-[#8B1428]">
                          {locale === "ta" ? "பதில்:" : "Reply:"}
                        </strong>{" "}
                        {rev.vendor_reply}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right: 3-Step Guided Booking Card */}
        <aside id="book" className="lg:col-span-5">
          <div className="sticky top-20 rounded-3xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 shadow-md">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <p className="text-[11px] text-[#5E524C]">
                  {t.vendorCard.startingFrom}
                </p>
                <p className="text-2xl font-bold text-[#8B1428]">
                  {activePriceInr > 0
                    ? formatINR(activePriceInr)
                    : locale === "ta"
                    ? "விலை கேட்கவும்"
                    : "On Enquiry"}
                </p>
              </div>
              <Calendar className="h-6 w-6 text-[#C9A24A]" />
            </div>

            {!isAuthenticated || !isDualVerified ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-950">
                  <div className="flex items-center gap-2 font-bold">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>
                      {locale === "ta"
                        ? "முன்பதிவுக்கு உள்நுழைவு தேவை"
                        : "Sign In Required to Book"}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed">
                    {locale === "ta"
                      ? "விலை மற்றும் விவரங்களை எளிதாகப் பார்க்கலாம். முன்பதிவு கோரிக்கை அனுப்பும் முன் கணக்கு சரிபார்ப்பு அவசியம்."
                      : "You can inspect all prices, map directions, and photos freely. Sign in and verify your account before sending a booking enquiry."}
                  </p>
                </div>
                <Link
                  href={`/login?redirectTo=/vendors/${vendor.slug}`}
                  className="min-h-[48px] flex w-full items-center justify-center gap-2 rounded-xl bg-[#8B1428] px-4 py-3 text-sm font-semibold text-white hover:bg-[#6E0F1F] transition"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {locale === "ta"
                      ? "உள்நுழைந்து முன்பதிவு செய்க"
                      : "Sign In to Check Availability & Book"}
                  </span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
                <div className="grid grid-cols-3 gap-1.5 text-center text-[11px] font-bold">
                  {[
                    { num: 1 as const, label: locale === "ta" ? "1. சேவை" : "1. Service" },
                    { num: 2 as const, label: locale === "ta" ? "2. தேதி" : "2. Date" },
                    { num: 3 as const, label: locale === "ta" ? "3. உறுதி" : "3. Confirm" },
                  ].map((s) => (
                    <button
                      key={s.num}
                      type="button"
                      onClick={() => setBookingStep(s.num)}
                      className={`min-h-[40px] rounded-xl py-2 transition ${
                        bookingStep === s.num
                          ? "bg-[#8B1428] text-[#C9A24A]"
                          : "bg-slate-100 text-[#5E524C]"
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>

                {bookingStep === 1 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-[#29221E]">
                      {locale === "ta"
                        ? "படி 1: சேவை / தொகுப்பைத் தேர்ந்தெடுக்கவும்"
                        : "Step 1: Choose Service or Package"}
                    </p>
                    {services.length > 0 && (
                      <select
                        value={selectedServiceId}
                        onChange={(e) => {
                          setSelectedServiceId(e.target.value);
                          setSelectedPackageId("");
                        }}
                        className="min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-sm"
                      >
                        {services.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title_en} ({formatINR(s.price_inr)})
                          </option>
                        ))}
                      </select>
                    )}
                    {packages.length > 0 && (
                      <select
                        value={selectedPackageId}
                        onChange={(e) => setSelectedPackageId(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-sm"
                      >
                        <option value="">
                          {locale === "ta" ? "சேவை மட்டும்" : "Use selected service"}
                        </option>
                        {packages.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.package_name_en} ({formatINR(p.price_inr)})
                          </option>
                        ))}
                      </select>
                    )}
                    <button
                      type="button"
                      onClick={() => setBookingStep(2)}
                      className="min-h-[46px] w-full rounded-xl bg-[#8B1428] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6E0F1F]"
                    >
                      {locale === "ta" ? "அடுத்து: தேதி தேர்வு →" : "Next: Pick Date →"}
                    </button>
                  </div>
                )}

                {bookingStep === 2 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-[#29221E]">
                      {locale === "ta"
                        ? "படி 2: நிகழ்வு தேதி மற்றும் விவரம்"
                        : "Step 2: Event Date & Details"}
                    </p>
                    <div>
                      <label className="block text-xs font-semibold text-[#29221E]">
                        {locale === "ta" ? "நிகழ்வு தேதி" : "Event Date"}
                      </label>
                      <input
                        type="date"
                        required
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-sm"
                      />
                      {isDateUnavailable && (
                        <p className="mt-1 flex items-center gap-1 text-xs font-semibold text-rose-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          <span>
                            {locale === "ta"
                              ? "இந்த தேதி ஏற்கனவே முன்பதிவு செய்யப்பட்டுள்ளது."
                              : "This date is marked unavailable by the vendor."}
                          </span>
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#29221E]">
                        {locale === "ta" ? "நிகழ்வு வகை" : "Event Type"}
                      </label>
                      <select
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-sm"
                      >
                        {EVENT_OCCASIONS.map((o) => (
                          <option key={o.slug} value={o.nameEn}>
                            {locale === "ta" ? o.nameTa : o.nameEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#29221E]">
                        {locale === "ta" ? "விருந்தினர்கள் எண்ணிக்கை" : "Estimated Guests"}
                      </label>
                      <input
                        type="number"
                        min={10}
                        value={guestCount}
                        onChange={(e) => setGuestCount(e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-sm"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingStep(1)}
                        className="min-h-[44px] rounded-xl border border-[#C9A24A]/35 text-xs font-semibold text-[#29221E]"
                      >
                        ← {locale === "ta" ? "பின்" : "Back"}
                      </button>
                      <button
                        type="button"
                        disabled={!eventDate || isDateUnavailable}
                        onClick={() => setBookingStep(3)}
                        className="min-h-[44px] rounded-xl bg-[#8B1428] text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {locale === "ta" ? "அடுத்து →" : "Review →"}
                      </button>
                    </div>
                  </div>
                )}

                {bookingStep === 3 && (
                  <div className="space-y-3">
                    <p className="text-xs font-bold text-[#29221E]">
                      {locale === "ta"
                        ? "படி 3: சரிபார்த்து உறுதி செய்க"
                        : "Step 3: Review & Send Request"}
                    </p>
                    <div className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-3.5 text-xs space-y-1.5">
                      <p>
                        <strong>{locale === "ta" ? "சேவை:" : "Package:"}</strong>{" "}
                        {activeLabel}
                      </p>
                      <p>
                        <strong>{locale === "ta" ? "தேதி:" : "Date:"}</strong>{" "}
                        {eventDate || "—"}
                      </p>
                      <p>
                        <strong>{locale === "ta" ? "நிகழ்வு:" : "Event:"}</strong>{" "}
                        {eventType} ({guestCount} guests)
                      </p>
                      <p className="pt-1 border-t border-[#C9A24A]/35 text-sm font-bold text-[#8B1428]">
                        {locale === "ta" ? "மதிப்பீடு:" : "Estimated Total:"}{" "}
                        {formatINR(activePriceInr)}
                      </p>
                    </div>

                    <textarea
                      rows={2}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2 text-xs"
                      placeholder={
                        locale === "ta"
                          ? "கூடுதல் குறிப்புகள் (விருப்பம்)..."
                          : "Optional notes (e.g., Muhurtham time)..."
                      }
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setBookingStep(2)}
                        className="min-h-[46px] rounded-xl border border-[#C9A24A]/35 text-xs font-semibold text-[#29221E]"
                      >
                        ← {locale === "ta" ? "மாற்று" : "Edit"}
                      </button>
                      <button
                        type="submit"
                        disabled={submitting || !eventDate || isDateUnavailable}
                        className="min-h-[46px] rounded-xl bg-[#8B1428] px-3 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
                      >
                        {submitting
                          ? locale === "ta"
                            ? "அனுப்புகிறது..."
                            : "Sending..."
                          : locale === "ta"
                          ? "முன்பதிவு அனுப்புக"
                          : "Confirm Request"}
                      </button>
                    </div>
                  </div>
                )}

                {bookingMessage && (
                  <div
                    className={`flex items-start gap-2 rounded-xl p-3 text-xs ${
                      bookingMessage.type === "success"
                        ? "bg-emerald-50 text-emerald-800"
                        : "bg-rose-50 text-rose-800"
                    }`}
                  >
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{bookingMessage.text}</span>
                  </div>
                )}
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
