"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, ShieldCheck, Star } from "lucide-react";
import { EmptyState } from "@/components/common/EmptyState";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatISTDate } from "@/lib/utils/format";
import type { BookingRecord } from "@/types/domain";

export interface CustomerReviewItem {
  id: string;
  booking_id: string;
  vendor_id: string;
  rating: number;
  comment_en: string | null;
  comment_ta: string | null;
  vendor_reply: string | null;
  created_at: string;
  vendorSlug: string | null;
  vendorNameEn: string;
  vendorNameTa: string | null;
  district: string | null;
}

export function ReviewsClient({
  reviews: initialReviews,
  pendingBookings: initialPendingBookings,
  isAuthenticated,
  supabaseReady,
}: {
  reviews: CustomerReviewItem[];
  pendingBookings: BookingRecord[];
  isAuthenticated: boolean;
  supabaseReady: boolean;
}) {
  const { locale, t } = useLanguage();
  const [reviews, setReviews] = useState(initialReviews);
  const [pendingBookings, setPendingBookings] = useState(initialPendingBookings);
  const [activeBookingId, setActiveBookingId] = useState<string | null>(
    initialPendingBookings[0]?.id ?? null
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmitReview(
    e: React.FormEvent,
    booking: BookingRecord
  ) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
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
        setFeedback({
          type: "error",
          text: data.error ?? "Unable to submit review.",
        });
        return;
      }

      const created = data.review;
      setReviews((prev) => [
        {
          id: created.id,
          booking_id: booking.id,
          vendor_id: booking.vendor_id,
          rating,
          comment_en: comment,
          comment_ta: null,
          vendor_reply: null,
          created_at: created.created_at ?? new Date().toISOString(),
          vendorSlug: null,
          vendorNameEn: `${booking.event_type} Vendor`,
          vendorNameTa: null,
          district: booking.district,
        },
        ...prev,
      ]);
      setPendingBookings((prev) => prev.filter((b) => b.id !== booking.id));
      setActiveBookingId(null);
      setComment("");
      setFeedback({
        type: "success",
        text:
          locale === "ta"
            ? "உங்கள் மதிப்பாய்வு சமர்ப்பிக்கப்பட்டது!"
            : "Your verified review has been published.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while submitting review.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl font-bold sm:text-3xl">
          {locale === "ta"
            ? "என் மதிப்பாய்வுகள் & கருத்துகள்"
            : "My Verified Reviews"}
        </h1>
        <p className="mt-1 text-xs text-slate-200 sm:text-sm">
          {locale === "ta"
            ? "நிறைவடைந்த முன்பதிவுகளுக்கு உண்மையான மதிப்பீடுகளைப் பகிருங்கள்."
            : "Share honest feedback for completed bookings and view vendor replies."}
        </p>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl p-3 text-xs font-medium ${
            feedback.type === "success"
              ? "border border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border border-rose-200 bg-rose-50 text-rose-900"
          }`}
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>{feedback.text}</span>
        </div>
      )}

      {!supabaseReady ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            locale === "ta"
              ? "Supabase இணைப்பு தேவை"
              : "Connect Supabase to view reviews"
          }
          description={
            locale === "ta"
              ? "உண்மையான வாடிக்கையாளர் மதிப்பீடுகள் மட்டுமே சேமிக்கப்பட்டு காட்டப்படும்."
              : "HAVENTRA only stores and displays real verified reviews after completed bookings."
          }
          actionLabel={t.nav.explore}
          actionHref="/explore"
        />
      ) : !isAuthenticated ? (
        <EmptyState
          icon={ShieldCheck}
          title={
            locale === "ta"
              ? "மதிப்பாய்வுகளைப் பார்க்க உள்நுழையவும்"
              : "Sign in to manage your reviews"
          }
          description={
            locale === "ta"
              ? "உங்கள் நிறைவடைந்த நிகழ்வுகளுக்கான மதிப்பீடுகளைப் பார்க்கவும் சேர்க்கவும் உள்நுழையவும்."
              : "Sign in to view reviews you have written or rate your completed event bookings."
          }
          actionLabel={t.nav.signIn}
          actionHref="/login?redirectTo=/customer/reviews"
        />
      ) : (
        <>
          {/* Completed Bookings Awaiting Review */}
          {pendingBookings.length > 0 && (
            <section className="rounded-2xl border border-[#C9A24A]/45 bg-[#FFF8EC]/70 p-4 space-y-3 sm:p-5">
              <h2 className="text-sm font-bold text-[#29221E]">
                {locale === "ta"
                  ? "மதிப்பாய்வு காத்திருக்கும் நிகழ்வுகள்"
                  : "Completed Bookings Ready to Review"}
              </h2>

              <div className="space-y-3">
                {pendingBookings.map((booking) => (
                  <div
                    key={booking.id}
                    className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-mono text-xs font-bold text-[#8B1428]">
                          {booking.booking_reference}
                        </p>
                        <p className="text-sm font-bold text-[#29221E]">
                          {booking.event_type} • {booking.district}
                        </p>
                        <p className="text-xs text-[#5E524C]">
                          {formatISTDate(booking.event_date, locale)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveBookingId(
                            activeBookingId === booking.id ? null : booking.id
                          )
                        }
                        className="min-h-[40px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
                      >
                        {locale === "ta" ? "மதிப்பீடு எழுதுக" : "Write Review"}
                      </button>
                    </div>

                    {activeBookingId === booking.id && (
                      <form
                        onSubmit={(e) => handleSubmitReview(e, booking)}
                        className="space-y-3 border-t border-slate-100 pt-3"
                      >
                        <div className="flex items-center gap-3">
                          <label className="text-xs font-semibold text-[#29221E]">
                            {locale === "ta" ? "மதிப்பீடு:" : "Rating:"}
                          </label>
                          <div className="flex gap-1">
                            {[1, 2, 3, 4, 5].map((num) => (
                              <button
                                key={num}
                                type="button"
                                onClick={() => setRating(num)}
                                className={`flex h-9 w-9 items-center justify-center rounded-lg border text-xs font-bold ${
                                  rating >= num
                                    ? "border-[#C9A24A] bg-[#8B1428] text-[#C9A24A]"
                                    : "border-[#C9A24A]/35 bg-[#FFF8EC] text-slate-400"
                                }`}
                              >
                                ★
                              </button>
                            ))}
                          </div>
                        </div>

                        <textarea
                          required
                          minLength={5}
                          rows={3}
                          value={comment}
                          onChange={(e) => setComment(e.target.value)}
                          placeholder={
                            locale === "ta"
                              ? "உங்கள் நிகழ்வு அனுபவத்தைப் பகிரவும்..."
                              : "Describe the service quality, punctuality, and experience..."
                          }
                          className="w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-3 text-xs sm:text-sm focus:border-[#8B1428] focus:bg-white focus:outline-none"
                        />

                        <button
                          type="submit"
                          disabled={submitting}
                          className="min-h-[44px] rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
                        >
                          {submitting
                            ? locale === "ta"
                              ? "சமர்ப்பிக்கிறது..."
                              : "Submitting..."
                            : locale === "ta"
                            ? "மதிப்பாய்வை சமர்ப்பிக்கவும்"
                            : "Publish Verified Review"}
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Published Reviews */}
          {reviews.length === 0 ? (
            <EmptyState
              icon={Star}
              title={
                locale === "ta"
                  ? "நீங்கள் இன்னும் மதிப்பாய்வு எதுவும் எழுதவில்லை"
                  : "No reviews submitted yet"
              }
              description={
                locale === "ta"
                  ? "நிகழ்வு நிறைவடைந்த பிறகு உங்கள் முன்பதிவுகளில் இருந்து நேரடியாக மதிப்பாய்வு எழுதலாம்."
                  : "Verified customer reviews can be submitted here after a vendor completes your booked event."
              }
              actionLabel={t.nav.bookings}
              actionHref="/customer/bookings"
            />
          ) : (
            <div className="space-y-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 shadow-xs space-y-2.5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      {rev.vendorSlug ? (
                        <Link
                          href={`/vendors/${rev.vendorSlug}`}
                          className="text-sm font-bold text-[#29221E] hover:text-[#8B1428] hover:underline"
                        >
                          {locale === "ta" && rev.vendorNameTa
                            ? rev.vendorNameTa
                            : rev.vendorNameEn}
                        </Link>
                      ) : (
                        <h3 className="text-sm font-bold text-[#29221E]">
                          {locale === "ta" && rev.vendorNameTa
                            ? rev.vendorNameTa
                            : rev.vendorNameEn}
                        </h3>
                      )}
                      {rev.district && (
                        <p className="text-[11px] text-[#5E524C]">
                          {rev.district}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#8B1428] px-2.5 py-1 text-xs font-bold text-[#C9A24A]">
                        <Star className="h-3.5 w-3.5 fill-[#C9A24A] text-[#C9A24A]" />
                        {rev.rating}/5
                      </span>
                      <span className="text-[11px] text-[#5E524C]">
                        {formatISTDate(rev.created_at, locale)}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs sm:text-sm leading-relaxed text-[#29221E]">
                    {locale === "ta" && rev.comment_ta
                      ? rev.comment_ta
                      : rev.comment_en}
                  </p>

                  {rev.vendor_reply && (
                    <div className="rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-3 text-xs text-[#29221E]">
                      <strong className="text-[#8B1428]">
                        {locale === "ta" ? "விற்பனையாளர் பதில்:" : "Vendor Reply:"}
                      </strong>{" "}
                      {rev.vendor_reply}
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
