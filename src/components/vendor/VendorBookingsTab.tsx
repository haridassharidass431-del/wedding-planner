"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  History,
  MapPin,
  MessageSquare,
  Send,
  Users,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate, formatISTDateTime } from "@/lib/utils/format";
import type { BookingRecord, BookingStatus } from "@/types/domain";

export interface VendorBookingHistoryEntry {
  id: string;
  booking_id: string;
  previous_status: BookingStatus | null;
  new_status: BookingStatus;
  note: string | null;
  created_at: string;
}

export function VendorBookingsTab({
  mode,
  bookings,
  historyMap = {},
  onBookingsChange,
  onDateBooked,
  onFeedback,
}: {
  mode: "enquiries" | "bookings";
  bookings: BookingRecord[];
  historyMap?: Record<string, VendorBookingHistoryEntry[]>;
  onBookingsChange: (next: BookingRecord[]) => void;
  onDateBooked?: (date: string, status: "booked" | "available", note: string) => void;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();
  const [statusFilter, setStatusFilter] = useState<
    "all" | "pending" | "accepted" | "completed" | "history"
  >(mode === "enquiries" ? "pending" : "all");
  const [pendingConfirm, setPendingConfirm] = useState<{
    bookingId: string;
    action: "accepted" | "rejected";
  } | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);

  const visibleBookings = bookings.filter((b) => {
    if (mode === "enquiries") return b.status === "pending";
    if (statusFilter === "pending") return b.status === "pending";
    if (statusFilter === "accepted") return b.status === "accepted";
    if (statusFilter === "completed") return b.status === "completed";
    if (statusFilter === "history")
      return b.status === "rejected" || b.status === "cancelled" || b.status === "completed";
    return true;
  });

  async function handleBookingDecision(
    booking: BookingRecord,
    status: BookingStatus,
    vendorNotes?: string
  ) {
    onFeedback(null);
    const res = await fetch(`/api/bookings/${booking.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        vendorNotes: vendorNotes ?? (noteDrafts[booking.id]?.trim() || undefined),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Unable to update booking status.");
      return;
    }

    onBookingsChange(
      bookings.map((b) => (b.id === booking.id ? data.booking : b))
    );
    if (status === "accepted" && onDateBooked) {
      onDateBooked(
        booking.event_date,
        "booked",
        `Booked (${booking.booking_reference})`
      );
    } else if (
      (status === "cancelled" || status === "rejected") &&
      booking.status === "accepted" &&
      onDateBooked
    ) {
      onDateBooked(
        booking.event_date,
        "available",
        `Released (${booking.booking_reference} ${status})`
      );
    }

    setPendingConfirm(null);
    onFeedback(
      status === booking.status
        ? locale === "ta"
          ? "வாடிக்கையாளருக்கு தகவல் அனுப்பப்பட்டது."
          : "Customer update saved & notified."
        : locale === "ta"
        ? `முன்பதிவு நிலை மாற்றப்பட்டது: ${status}`
        : `Booking marked as ${status}.`
    );
  }

  return (
    <div className="space-y-4">
      {mode === "bookings" && (
        <div className="flex flex-wrap gap-1.5">
          {[
            { id: "all" as const, en: "All", ta: "அனைத்தும்" },
            { id: "pending" as const, en: "New Enquiries", ta: "புதியவை" },
            { id: "accepted" as const, en: "Accepted", ta: "ஏற்றுக்கொண்டவை" },
            { id: "completed" as const, en: "Completed", ta: "நிறைவடைந்தவை" },
            { id: "history" as const, en: "History", ta: "வரலாறு" },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={`min-h-[36px] rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === f.id
                  ? "bg-[#8B1428] text-white"
                  : "border border-[#C9A24A]/35 bg-white text-[#29221E]"
              }`}
            >
              {locale === "ta" ? f.ta : f.en}
            </button>
          ))}
        </div>
      )}

      {visibleBookings.length === 0 ? (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-6 text-xs text-[#5E524C]">
          {mode === "enquiries"
            ? locale === "ta"
              ? "புதிய விசாரணைகள் இல்லை."
              : "No pending booking enquiries."
            : locale === "ta"
            ? "இந்தப் பிரிவில் முன்பதிவுகள் இல்லை."
            : "No booking records match this filter."}
        </div>
      ) : (
        <div className="space-y-4">
          {visibleBookings.map((b) => {
            const history = historyMap[b.id] ?? [];
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 sm:p-5 space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#8B1428]">
                        {b.booking_reference}
                      </span>
                      <span className="rounded-full bg-[#FFF3D6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                        {b.status}
                      </span>
                    </div>

                    <p className="text-sm font-bold text-[#29221E]">
                      {b.event_type} • {formatISTDate(b.event_date, locale)}
                      {b.event_time_slot ? ` (${b.event_time_slot})` : ""}
                    </p>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#5E524C]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#8B1428]" />
                        {b.district}
                        {b.venue_address ? ` — ${b.venue_address}` : ""}
                      </span>
                      {b.guest_count && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-[#C9A24A]" />
                          {b.guest_count} {locale === "ta" ? "விருந்தினர்கள்" : "guests"}
                        </span>
                      )}
                      <span className="font-bold text-[#8B1428]">
                        {formatINR(b.total_amount_inr)}
                      </span>
                    </div>

                    {b.customer_notes && (
                      <p className="mt-1 rounded-xl bg-[#FFF8EC] p-2.5 text-xs text-[#29221E]">
                        <strong>
                          {locale === "ta" ? "வாடிக்கையாளர் குறிப்பு:" : "Customer Note:"}
                        </strong>{" "}
                        {b.customer_notes}
                      </p>
                    )}

                    {b.vendor_notes && (
                      <p className="rounded-xl bg-emerald-50/70 p-2.5 text-xs text-emerald-950">
                        <strong>
                          {locale === "ta" ? "உங்கள் பதில்:" : "Your Update:"}
                        </strong>{" "}
                        {b.vendor_notes}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2 shrink-0">
                    {history.length > 0 && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedHistoryId(
                            expandedHistoryId === b.id ? null : b.id
                          )
                        }
                        className="min-h-[38px] inline-flex items-center gap-1 rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                      >
                        <History className="h-3.5 w-3.5" />
                        <span>{locale === "ta" ? "வரலாறு" : "History"}</span>
                      </button>
                    )}

                    {b.status === "pending" && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingConfirm({
                              bookingId: b.id,
                              action: "accepted",
                            })
                          }
                          className="min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>{locale === "ta" ? "ஏற்றுக்கொள்" : "Accept"}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingConfirm({
                              bookingId: b.id,
                              action: "rejected",
                            })
                          }
                          className="min-h-[40px] inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          <span>{locale === "ta" ? "நிராகரி" : "Decline"}</span>
                        </button>
                      </>
                    )}

                    {b.status === "accepted" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleBookingDecision(b, "completed")}
                          className="min-h-[40px] rounded-xl bg-[#8B1428] px-3.5 py-1.5 text-xs font-semibold text-white"
                        >
                          {locale === "ta" ? "நிறைவடைந்தது" : "Mark Completed"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleBookingDecision(b, "cancelled")}
                          className="min-h-[40px] rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-semibold text-rose-700"
                        >
                          {locale === "ta" ? "ரத்து செய்" : "Cancel"}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {pendingConfirm?.bookingId === b.id && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
                    <span>
                      {pendingConfirm.action === "accepted"
                        ? locale === "ta"
                          ? "இந்த முன்பதிவை உறுதி செய்து தேதியைப் பூட்டவா?"
                          : "Confirm accepting this booking and locking this event date?"
                        : locale === "ta"
                        ? "இந்த முன்பதிவை நிராகரிக்கவா?"
                        : "Are you sure you want to decline this booking?"}
                    </span>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleBookingDecision(b, pendingConfirm.action)
                        }
                        className="rounded-lg bg-[#8B1428] px-3 py-1.5 font-semibold text-white"
                      >
                        {locale === "ta" ? "ஆம், உறுதி" : "Yes, Confirm"}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingConfirm(null)}
                        className="rounded-lg border border-[#C9A24A]/50 bg-white px-3 py-1.5 font-semibold text-[#29221E]"
                      >
                        {locale === "ta" ? "வேண்டாம்" : "Cancel"}
                      </button>
                    </div>
                  </div>
                )}

                {/* Approved Customer Contact / Message Update */}
                {(b.status === "pending" || b.status === "accepted") && (
                  <div className="flex flex-col sm:flex-row gap-2 border-t border-[#F4ECE0] pt-3">
                    <div className="relative flex-1">
                      <MessageSquare className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 text-[#8A7D77]" />
                      <input
                        type="text"
                        value={noteDrafts[b.id] ?? ""}
                        onChange={(e) =>
                          setNoteDrafts((prev) => ({
                            ...prev,
                            [b.id]: e.target.value,
                          }))
                        }
                        placeholder={
                          locale === "ta"
                            ? "வாடிக்கையாளருக்கு அங்கீகரிக்கப்பட்ட செய்தி / நேரம் அனுப்ப..."
                            : "Send approved booking message or schedule note to customer..."
                        }
                        className="min-h-[40px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] pl-8 pr-3 text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={!noteDrafts[b.id]?.trim()}
                      onClick={() =>
                        handleBookingDecision(
                          b,
                          b.status,
                          noteDrafts[b.id]?.trim()
                        )
                      }
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#8B1428] bg-white px-3.5 py-1.5 text-xs font-semibold text-[#8B1428] hover:bg-[#FFF8EC] disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>
                        {locale === "ta" ? "செய்தி அனுப்பு" : "Notify Customer"}
                      </span>
                    </button>
                    <Link
                      href={`/vendor?tab=support&ref=${encodeURIComponent(
                        b.booking_reference
                      )}`}
                      className="min-h-[40px] inline-flex items-center justify-center rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-1.5 text-[11px] font-semibold text-[#5E524C] hover:text-[#29221E]"
                    >
                      {locale === "ta" ? "உதவி / அழைப்பு" : "Contact Desk"}
                    </Link>
                  </div>
                )}

                {expandedHistoryId === b.id && history.length > 0 && (
                  <div className="space-y-1.5 rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-3 text-[11px]">
                    <p className="font-bold text-[#29221E]">
                      {locale === "ta" ? "முன்பதிவு வரலாறு" : "Booking Timeline"}
                    </p>
                    {history.map((h) => (
                      <div
                        key={h.id}
                        className="flex flex-wrap justify-between gap-2 border-t border-[#EAD9BF] pt-1.5 first:border-t-0 first:pt-0"
                      >
                        <span>
                          <strong className="uppercase text-[#8B1428]">
                            {h.new_status}
                          </strong>
                          {h.note ? ` — ${h.note}` : ""}
                        </span>
                        <span className="text-[#8A7D77]">
                          {formatISTDateTime(h.created_at, locale)}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
