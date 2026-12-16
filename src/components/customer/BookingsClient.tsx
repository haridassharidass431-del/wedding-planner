"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarCheck, Clock, ShieldCheck, Star, XCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate } from "@/lib/utils/format";
import type { BookingRecord } from "@/types/domain";

export function BookingsClient({
  bookings: initialBookings,
  isAuthenticated,
  supabaseReady,
}: {
  bookings: BookingRecord[];
  isAuthenticated: boolean;
  supabaseReady: boolean;
}) {
  const { locale, t } = useLanguage();
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [reviewingId, setReviewingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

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
    setFeedback("Booking cancelled.");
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
    setFeedback("Thank you! Your verified review has been published.");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1615]">
            {t.customer.bookingsTitle}
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#5F5551]">
            {t.customer.bookingsSubtitle}
          </p>
        </div>
        <Link
          href="/explore"
          className="inline-flex w-fit items-center rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581219]"
        >
          {t.nav.explore}
        </Link>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#DFCDAE] bg-[#FFF8EB] px-4 py-3 text-xs text-[#6E490E]">
          {feedback}
        </div>
      )}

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
              ? "Configure Supabase environment variables in .env.local and sign in to view and manage live bookings."
              : "Sign in with your HAVENTRA account to view booking history and status updates."}
          </p>
          <Link
            href="/login?redirectTo=/customer/bookings"
            className="mt-5 inline-flex items-center rounded-xl bg-[#7C1D26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
          >
            {t.nav.signIn}
          </Link>
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <CalendarCheck className="mx-auto h-10 w-10 text-[#C8922A]" />
          <p className="mt-3 text-sm font-bold text-[#1B1615]">
            {t.customer.noBookings}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#7C1D26]">
                      {b.booking_reference}
                    </span>
                    <span className="rounded-full bg-[#F5E6C4] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#6E490E]">
                      {b.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-bold text-[#1B1615]">
                    {b.event_type} • {b.district}
                  </p>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-xs text-[#5F5551]">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatISTDate(b.event_date, locale)}</span>
                  </p>
                </div>

                <div className="flex sm:flex-col sm:items-end justify-between gap-2">
                  <div className="text-left sm:text-right">
                    <p className="text-[11px] text-[#8A7D77]">Total</p>
                    <p className="text-base font-bold text-[#7C1D26]">
                      {formatINR(b.total_amount_inr)}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    {(b.status === "pending" || b.status === "accepted") && (
                      <button
                        type="button"
                        onClick={() => handleCancelBooking(b.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Cancel</span>
                      </button>
                    )}

                    {b.status === "completed" && (
                      <button
                        type="button"
                        onClick={() =>
                          setReviewingId(reviewingId === b.id ? null : b.id)
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-[#C8922A] bg-[#FFF8EB] px-2.5 py-1.5 text-xs font-semibold text-[#6E490E]"
                      >
                        <Star className="h-3.5 w-3.5" />
                        <span>Write Review</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {reviewingId === b.id && (
                <form
                  onSubmit={(e) => handleReviewSubmit(e, b)}
                  className="border-t border-[#F4ECE0] pt-3 space-y-3"
                >
                  <div className="flex items-center gap-3">
                    <label className="text-xs font-semibold text-[#3F3735]">
                      Rating
                    </label>
                    <select
                      value={rating}
                      onChange={(e) => setRating(Number(e.target.value))}
                      className="rounded-lg border border-[#DFCDAE] bg-[#FCF9F2] px-2.5 py-1 text-xs"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>
                          {r} Stars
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
                    placeholder="Share your experience with this vendor..."
                    className="w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] p-2.5 text-xs"
                  />
                  <button
                    type="submit"
                    className="rounded-lg bg-[#7C1D26] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Submit Verified Review
                  </button>
                </form>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
