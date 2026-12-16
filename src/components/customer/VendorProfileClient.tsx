"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  Calendar,
  Lock,
  MapPin,
  ShieldCheck,
  Star,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { VendorServiceItem, VendorSummary } from "@/types/domain";

export function VendorProfileClient({
  vendor,
  services,
  isAuthenticated,
  isDualVerified,
}: {
  vendor: VendorSummary;
  services: VendorServiceItem[];
  isAuthenticated: boolean;
  isDualVerified: boolean;
}) {
  const { locale } = useLanguage();
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    services[0]?.id ?? ""
  );
  const [eventDate, setEventDate] = useState("");
  const [eventType, setEventType] = useState("Wedding / Muhurtham");
  const [guestCount, setGuestCount] = useState("300");
  const [notes, setNotes] = useState("");
  const [bookingMessage, setBookingMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleBookingSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setBookingMessage(null);

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendorId: vendor.id,
          serviceId: selectedServiceId || null,
          eventDate,
          eventType,
          district: vendor.district,
          guestCount: Number(guestCount) || null,
          customerNotes: notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setBookingMessage(data.error ?? "Unable to submit booking.");
      } else {
        setBookingMessage(
          `Booking request created: ${data.booking.booking_reference}`
        );
      }
    } catch {
      setBookingMessage("Network error while creating booking.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-4 text-xs text-[#5F5551]">
        <Link href="/explore" className="hover:text-[#7C1D26]">
          ← {locale === "ta" ? "விற்பனையாளர்களுக்குத் திரும்பு" : "Back to Explore"}
        </Link>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Left: Vendor Details, Packages, Reviews */}
        <div className="lg:col-span-2 space-y-8">
          <div className="overflow-hidden rounded-2xl border border-[#E8DBC5] bg-white shadow-xs">
            <div className="relative h-64 sm:h-80 w-full bg-[#EFE5D5]">
              {vendor.cover_image_url && (
                <Image
                  src={vendor.cover_image_url}
                  alt={vendor.business_name_en}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              )}
              <div className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-[#1B1615]/85 px-3 py-1 text-xs font-semibold text-[#F5E6C4]">
                <BadgeCheck className="h-4 w-4 text-[#E9C46A]" />
                <span>HAVENTRA Verified Vendor</span>
              </div>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="font-display text-2xl font-bold text-[#1B1615] sm:text-3xl">
                    {locale === "ta" && vendor.business_name_ta
                      ? vendor.business_name_ta
                      : vendor.business_name_en}
                  </h1>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm text-[#5F5551]">
                    <MapPin className="h-4 w-4 text-[#7C1D26]" />
                    <span>
                      {vendor.city_area ? `${vendor.city_area}, ` : ""}
                      {vendor.district}
                    </span>
                  </p>
                </div>

                {vendor.average_rating ? (
                  <div className="flex items-center gap-1.5 rounded-xl bg-[#FFF8EB] px-3 py-2 text-sm font-bold text-[#6E490E]">
                    <Star className="h-4 w-4 fill-[#C8922A] text-[#C8922A]" />
                    <span>{vendor.average_rating.toFixed(1)}</span>
                    <span className="text-xs font-normal text-[#8A7D77]">
                      ({vendor.review_count ?? 0})
                    </span>
                  </div>
                ) : null}
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[#3F3735]">
                {locale === "ta" && vendor.description_ta
                  ? vendor.description_ta
                  : vendor.description_en}
              </p>
            </div>
          </div>

          {/* Services & INR Packages */}
          <section className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
            <h2 className="font-display text-2xl font-bold text-[#1B1615]">
              {locale === "ta"
                ? "சேவைகள் & கட்டண விவரங்கள் (INR)"
                : "Services & Packages (INR)"}
            </h2>
            <div className="mt-4 space-y-3">
              {services.length > 0 ? (
                services.map((srv) => (
                  <div
                    key={srv.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] p-4"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-[#1B1615]">
                        {locale === "ta" && srv.title_ta
                          ? srv.title_ta
                          : srv.title_en}
                      </h3>
                      <p className="mt-1 text-xs text-[#5F5551]">
                        {locale === "ta" && srv.description_ta
                          ? srv.description_ta
                          : srv.description_en}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-base font-bold text-[#7C1D26]">
                        {formatINR(srv.price_inr)}
                      </p>
                      <p className="text-[11px] text-[#8A7D77]">
                        {srv.price_unit.replace("_", " ")}
                      </p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] p-4 flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-[#1B1615]">
                      {locale === "ta"
                        ? "அடிப்படை நிகழ்வு தொகுப்பு"
                        : "Standard Event Package"}
                    </h3>
                    <p className="text-xs text-[#5F5551]">
                      {locale === "ta"
                        ? "விருப்பத்திற்கேற்ப மாற்றியமைக்கக்கூடிய சேவை"
                        : "Customizable event package based on date and guest count"}
                    </p>
                  </div>
                  <p className="text-base font-bold text-[#7C1D26]">
                    {formatINR(vendor.starting_price_inr)}
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Verified Reviews Placeholder */}
          <section className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
            <h2 className="font-display text-2xl font-bold text-[#1B1615]">
              {locale === "ta" ? "வாடிக்கையாளர் மதிப்பீடுகள்" : "Verified Customer Reviews"}
            </h2>
            <p className="mt-2 text-xs text-[#5F5551]">
              {locale === "ta"
                ? "நிறைவடைந்த முன்பதிவுகளுக்கு மட்டுமே வாடிக்கையாளர்கள் மதிப்பீடு வழங்க முடியும்."
                : "Only customers with completed HAVENTRA bookings can submit verified ratings and reviews."}
            </p>
          </section>
        </div>

        {/* Right: Dual-OTP Gated Booking Request Card */}
        <aside className="lg:col-span-1">
          <div className="sticky top-24 rounded-2xl border border-[#DFCDAE] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#F4ECE0] pb-4">
              <div>
                <p className="text-xs text-[#8A7D77]">
                  {locale === "ta" ? "தொடக்க கட்டணம்" : "Starting from"}
                </p>
                <p className="text-2xl font-bold text-[#7C1D26]">
                  {formatINR(vendor.starting_price_inr)}
                </p>
              </div>
              <Calendar className="h-6 w-6 text-[#C8922A]" />
            </div>

            {!isAuthenticated || !isDualVerified ? (
              <div className="mt-5 space-y-4">
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                  <div className="flex items-center gap-2 font-bold">
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>
                      {locale === "ta"
                        ? "முன்பதிவுக்கு உள்நுழைவு & இரட்டை OTP அவசியம்"
                        : "Login & Dual OTP Required to Book"}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed">
                    {locale === "ta"
                      ? "முன்பதிவு கோரிக்கை அனுப்புவதற்கு முன் Gmail OTP மற்றும் மொபைல் OTP இரண்டும் சரிபார்க்கப்பட வேண்டும்."
                      : "Guests can browse freely. Before booking, HAVENTRA verifies both Gmail OTP and Mobile OTP on the server."}
                  </p>
                </div>
                <Link
                  href={`/login?redirectTo=/vendors/${vendor.slug}`}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7C1D26] px-4 py-3 text-sm font-semibold text-white hover:bg-[#581219] transition"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>
                    {locale === "ta"
                      ? "உள்நுழைந்து சரிபார்க்கவும்"
                      : "Sign In & Verify Account"}
                  </span>
                </Link>
              </div>
            ) : (
              <form onSubmit={handleBookingSubmit} className="mt-5 space-y-4">
                {services.length > 0 && (
                  <div>
                    <label className="block text-xs font-semibold text-[#3F3735]">
                      Select Package
                    </label>
                    <select
                      value={selectedServiceId}
                      onChange={(e) => setSelectedServiceId(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
                    >
                      {services.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.title_en} ({formatINR(s.price_inr)})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#3F3735]">
                    Event Date (IST)
                  </label>
                  <input
                    type="date"
                    required
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3F3735]">
                    Event Type
                  </label>
                  <input
                    type="text"
                    required
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3F3735]">
                    Estimated Guests
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={guestCount}
                    onChange={(e) => setGuestCount(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#3F3735]">
                    Requirements / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
                    placeholder="Muhurtham timing, stage setup notes..."
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl bg-[#7C1D26] px-4 py-3 text-sm font-semibold text-white hover:bg-[#581219] disabled:opacity-60"
                >
                  {submitting ? "Submitting..." : "Request Event Booking"}
                </button>

                {bookingMessage && (
                  <p className="rounded-xl bg-[#F4ECE0] p-3 text-xs text-[#1B1615]">
                    {bookingMessage}
                  </p>
                )}
              </form>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
