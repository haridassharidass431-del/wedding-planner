"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  History,
  ShieldCheck,
  Star,
  XCircle,
} from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate, formatISTDateTime } from "@/lib/utils/format";
import type { BookingRecord, BookingStatus } from "@/types/domain";

export interface BookingStatusHistoryEntry {
  id: string;
  booking_id: string;
  previous_status: BookingStatus | null;
  new_status: BookingStatus;
  note: string | null;
  created_at: string;
}

function getBookingStepIndex(status: BookingStatus): number {
  if (status === "completed") return 3;
  if (status === "accepted") return 2;
  if (status === "pending") return 1;
  return 0;
}

export function BookingsClient({
  bookings: initialBookings,
  historyMap = {},
  currentPage = 1,
  pageSize = 10,
  totalCount = initialBookings.length,
  isAuthenticated,
  supabaseReady,
}: {
  bookings: BookingRecord[];
  historyMap?: Record<string, BookingStatusHistoryEntry[]>;
  currentPage?: number;
  pageSize?: number;
  totalCount?: number;
  isAuthenticated: boolean;
  supabaseReady: boolean;
}) {
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  function getStatusLabel(status: BookingStatus): string {
    if (locale === "ta") {
      switch (status) {
        case "pending":
          return "விற்பனையாளர் பதிலுக்குக் காத்திருக்கிறது";
        case "accepted":
          return "உறுதி செய்யப்பட்டது";
        case "completed":
          return "நிறைவடைந்தது";
        case "rejected":
          return "நிராகரிக்கப்பட்டது";
        case "cancelled":
          return "ரத்து செய்யப்பட்டது";
      }
    }
    switch (status) {
      case "pending":
        return "Waiting for Vendor Reply";
      case "accepted":
        return "Confirmed by Vendor";
      case "completed":
        return "Event Completed";
      case "rejected":
        return "Declined by Vendor";
      case "cancelled":
        return "Cancelled";
    }
  }

  async function handleCancelBooking(bookingId: string) {
    setFeedback(null);
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: "cancelled",
        cancellationReason: "Cancelled by customer",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Failed to cancel booking.");
      return;
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status: "cancelled" } : b))
    );
    setFeedback(
      locale === "ta" ? "முன்பதிவு ரத்து செய்யப்பட்டது." : "Booking cancelled."
    );
  }

  async function handleReviewSubmit(e: React.FormEvent, booking: BookingRecord) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        bookingId: booking.id,
        vendorId: booking.vendor_id,
        rating,
        commentEn: comment,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Could not submit review.");
      return;
    }
    setReviewingId(null);
    setComment("");
    setFeedback(
      locale === "ta"
        ? "மதிப்பீடு சமர்ப்பிக்கப்பட்டது!"
        : "Review submitted! Thank you."
    );
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold">
              {t.customer.bookingsTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-200">
              {t.customer.bookingsSubtitle}
            </p>
          </div>
          <Link
            href="/explore"
            className="min-h-[44px] inline-flex items-center rounded-xl bg-white px-4 py-2 text-xs font-semibold text-[#29221E] hover:bg-[#FFF8EC] transition"
          >
            {locale === "ta" ? "+ புதிய முன்பதிவு" : "+ New Booking"}
          </Link>
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#C9A24A]/45 bg-[#FFF8EC] p-3 text-xs font-medium text-[#6E0F1F]">
          {feedback}
        </div>
      )}

      {!supabaseReady ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            locale === "ta"
              ? "Supabase இணைப்பு தேவை"
              : "Connect Supabase to manage bookings"
          }
          description={
            locale === "ta"
              ? "உண்மையான முன்பதிவுகள் மட்டுமே சேமிக்கப்படும்."
              : "Booking requests and status tracking activate once Supabase is configured."
          }
          actionLabel={t.nav.explore}
          actionHref="/explore"
        />
      ) : !isAuthenticated ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            locale === "ta"
              ? "முன்பதிவுகளைப் பார்க்க உள்நுழையவும்"
              : "Sign in to view your bookings"
          }
          description={
            locale === "ta"
              ? "உங்கள் நிகழ்வு முன்பதிவு நிலை மற்றும் வரலாற்றைப் பார்க்க உள்நுழையவும்."
              : "Verify your Gmail and mobile account to track booking confirmations."
          }
          actionLabel={t.nav.signIn}
          actionHref="/login?redirectTo=/customer/bookings"
        />
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={CalendarCheck}
          title={t.customer.noBookings}
          description={
            locale === "ta"
              ? "திருவாரூர் மற்றும் தமிழ்நாட்டில் உள்ள மண்டபங்கள் மற்றும் சேவைகளைத் தேர்ந்தெடுத்து முன்பதிவு செய்யுங்கள்."
              : "Browse verified Mahals and event vendors in Tamil Nadu to send your first booking request."
          }
          actionLabel={t.nav.explore}
          actionHref="/explore"
        />
      ) : (
        <>
          <div className="space-y-4">
            {bookings.map((b) => {
              const stepIndex = getBookingStepIndex(b.status);
              const historyEntries = historyMap[b.id] ?? [];

              return (
                <div
                  key={b.id}
                  className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-xs font-bold text-[#8B1428]">
                          {b.booking_reference}
                        </span>
                        <span className="rounded-full bg-[#8B1428] px-2.5 py-0.5 text-[11px] font-bold text-[#C9A24A]">
                          {getStatusLabel(b.status)}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm font-bold text-[#29221E]">
                        {b.event_type} • {b.district}
                      </p>
                      <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5E524C]">
                        <Clock className="h-3.5 w-3.5 text-[#8B1428]" />
                        <span>{formatISTDate(b.event_date, locale)}</span>
                      </p>
                    </div>

                    <div className="flex sm:flex-col sm:items-end justify-between gap-2">
                      <div className="text-left sm:text-right">
                        <p className="text-[11px] text-[#5E524C]">
                          {locale === "ta" ? "மொத்த தொகை" : "Total"}
                        </p>
                        <p className="text-base font-bold text-[#8B1428]">
                          {formatINR(b.total_amount_inr)}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {historyEntries.length > 0 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedHistoryId(
                                expandedHistoryId === b.id ? null : b.id
                              )
                            }
                            className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-1.5 text-xs font-semibold text-[#29221E] hover:border-[#C9A24A]"
                          >
                            <History className="h-3.5 w-3.5 text-[#8B1428]" />
                            <span>
                              {locale === "ta" ? "நிலை வரலாறு" : "Timeline"}
                            </span>
                          </button>
                        )}

                        {(b.status === "pending" || b.status === "accepted") && (
                          <button
                            type="button"
                            onClick={() => handleCancelBooking(b.id)}
                            className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>{locale === "ta" ? "ரத்து செய்" : "Cancel"}</span>
                          </button>
                        )}

                        {b.status === "completed" && (
                          <button
                            type="button"
                            onClick={() =>
                              setReviewingId(reviewingId === b.id ? null : b.id)
                            }
                            className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-[#C9A24A] bg-[#8B1428] px-3 py-1.5 text-xs font-semibold text-[#C9A24A]"
                          >
                            <Star className="h-3.5 w-3.5" />
                            <span>
                              {locale === "ta" ? "மதிப்பீடு எழுதுக" : "Write Review"}
                            </span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 3-step visual booking status tracker */}
                  {stepIndex > 0 && (
                    <div className="grid grid-cols-3 gap-2 border-t border-slate-100 pt-3 text-[11px] font-semibold">
                      {[
                        {
                          step: 1,
                          label: locale === "ta" ? "1. கோரிக்கை" : "1. Requested",
                        },
                        {
                          step: 2,
                          label: locale === "ta" ? "2. உறுதி" : "2. Confirmed",
                        },
                        {
                          step: 3,
                          label: locale === "ta" ? "3. நிறைவு" : "3. Completed",
                        },
                      ].map((item) => (
                        <div
                          key={item.step}
                          className={`rounded-lg px-2 py-2 text-center ${
                            stepIndex >= item.step
                              ? "bg-[#FFF8EC] text-[#6E0F1F] border border-[#C9A24A]/45"
                              : "bg-[#FFF8EC] text-slate-400"
                          }`}
                        >
                          {item.label}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Status History Timeline */}
                  {expandedHistoryId === b.id && historyEntries.length > 0 && (
                    <div className="space-y-2 rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-3 text-xs">
                      <p className="font-bold text-[#29221E]">
                        {locale === "ta"
                          ? "முன்பதிவு நிலை மாற்றங்கள்"
                          : "Booking Status History"}
                      </p>
                      {historyEntries.map((h) => (
                        <div
                          key={h.id}
                          className="flex flex-wrap items-center justify-between gap-2 border-t border-[#C9A24A]/35 pt-2 first:border-t-0 first:pt-0"
                        >
                          <div>
                            <span className="font-semibold text-[#8B1428] uppercase">
                              {h.new_status}
                            </span>
                            {h.note && (
                              <span className="ml-2 text-[#5E524C]">
                                — {h.note}
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] text-[#5E524C]">
                            {formatISTDateTime(h.created_at, locale)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {reviewingId === b.id && (
                    <form
                      onSubmit={(e) => handleReviewSubmit(e, b)}
                      className="space-y-3 border-t border-slate-100 pt-3"
                    >
                      <div className="flex items-center gap-3">
                        <label className="text-xs font-semibold text-[#29221E]">
                          {locale === "ta" ? "மதிப்பீடு" : "Rating"}
                        </label>
                        <select
                          value={rating}
                          onChange={(e) => setRating(Number(e.target.value))}
                          className="rounded-lg border border-[#C9A24A]/35 bg-[#FFF8EC] px-2.5 py-1.5 text-xs"
                        >
                          {[5, 4, 3, 2, 1].map((r) => (
                            <option key={r} value={r}>
                              {r} ★
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        required
                        minLength={5}
                        rows={2}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          locale === "ta"
                            ? "உங்கள் அனுபவத்தை இங்கே பகிரவும்..."
                            : "Share your experience with this vendor..."
                        }
                        className="w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-2.5 text-xs focus:border-[#8B1428] focus:bg-white focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="min-h-[40px] rounded-xl bg-[#8B1428] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
                      >
                        {locale === "ta"
                          ? "சமர்ப்பிக்கவும்"
                          : "Submit Verified Review"}
                      </button>
                    </form>
                  )}
                </div>
              );
            })}
          </div>

          {totalPages > 1 && (
            <nav
              aria-label="Bookings pagination"
              className="flex items-center justify-center gap-3 pt-2"
            >
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() =>
                  router.push(`/customer/bookings?page=${currentPage - 1}`)
                }
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#C9A24A]/35 bg-white px-4 py-2 text-xs font-semibold text-[#29221E] disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>{locale === "ta" ? "முந்தைய" : "Previous"}</span>
              </button>
              <span className="rounded-xl bg-[#8B1428] px-3.5 py-2 text-xs font-bold text-[#C9A24A]">
                {currentPage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() =>
                  router.push(`/customer/bookings?page=${currentPage + 1}`)
                }
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[#C9A24A]/35 bg-white px-4 py-2 text-xs font-semibold text-[#29221E] disabled:opacity-40"
              >
                <span>{locale === "ta" ? "அடுத்தது" : "Next"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
