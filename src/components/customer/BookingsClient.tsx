"use client";

import Link from "next/link";
import { CalendarCheck, Clock, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate } from "@/lib/utils/format";
import type { BookingRecord } from "@/types/domain";

export function BookingsClient({
  bookings,
  isAuthenticated,
  supabaseReady,
}: {
  bookings: BookingRecord[];
  isAuthenticated: boolean;
  supabaseReady: boolean;
}) {
  const { locale } = useLanguage();

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#1B1615]">
            {locale === "ta" ? "என் முன்பதிவுகள்" : "My Bookings"}
          </h1>
          <p className="mt-1 text-sm text-[#5F5551]">
            {locale === "ta"
              ? "உங்கள் நிகழ்வு முன்பதிவுகளின் நிலை மற்றும் கட்டண விவரங்கள் (INR / IST)."
              : "Track your event booking requests, vendor responses, and INR totals (Asia/Kolkata)."}
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex w-fit items-center rounded-xl bg-[#7C1D26] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
        >
          {locale === "ta" ? "புதிய சேவை தேடுக" : "Explore More Vendors"}
        </Link>
      </div>

      {!supabaseReady || !isAuthenticated ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <ShieldCheck className="mx-auto h-10 w-10 text-[#7C1D26]" />
          <h2 className="mt-3 text-lg font-bold text-[#1B1615]">
            {locale === "ta"
              ? "முன்பதிவுகளைக் காண உள்நுழையவும்"
              : "Sign In Required for My Bookings"}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#5F5551]">
            {!supabaseReady
              ? "Supabase is currently in Phase 1 setup mode. Connect your Supabase project in .env.local and sign in with Gmail + Mobile OTP to manage live bookings."
              : "Please sign in with your verified HAVENTRA account to view or cancel bookings."}
          </p>
          <Link
            href="/login?redirectTo=/bookings"
            className="mt-5 inline-flex items-center rounded-xl bg-[#7C1D26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
          >
            {locale === "ta" ? "உள்நுழைக" : "Go to Sign In"}
          </Link>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-[#C8922A]" />
          <h2 className="mt-3 text-base font-bold text-[#1B1615]">
            {locale === "ta" ? "முன்பதிவுகள் இன்னும் இல்லை" : "No Bookings Yet"}
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            {locale === "ta"
              ? "சரிபார்க்கப்பட்ட விற்பனையாளர்களைப் பார்த்து முதல் முன்பதிவைத் தொடங்குங்கள்."
              : "Shortlist an approved vendor from Explore and send your first booking request."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#E8DBC5] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#7C1D26]">
                    {b.booking_reference}
                  </span>
                  <span className="rounded-full bg-[#F5E6C4] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[#6E490E]">
                    {b.status}
                  </span>
                </div>
                <p className="mt-1.5 text-sm font-bold text-[#1B1615]">
                  {b.event_type} • {b.district}
                </p>
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5F5551]">
                  <Clock className="h-3.5 w-3.5" />
                  <span>{formatISTDate(b.event_date, locale)}</span>
                </p>
              </div>
              <div className="text-left sm:text-right">
                <p className="text-xs text-[#8A7D77]">Total Amount</p>
                <p className="text-lg font-bold text-[#7C1D26]">
                  {formatINR(b.total_amount_inr)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
