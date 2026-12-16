"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  LifeBuoy,
  Package,
  Plus,
  ShieldCheck,
  Star,
  Store,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatINR, formatISTDate } from "@/lib/utils/format";
import type {
  AvailabilityStatus,
  BookingRecord,
  VendorServiceItem,
} from "@/types/domain";

type VendorTab =
  | "overview"
  | "profile"
  | "services"
  | "availability"
  | "bookings"
  | "earnings"
  | "reviews"
  | "support";

interface VendorAvailabilityRow {
  id: string;
  available_date: string;
  status: AvailabilityStatus;
  note: string | null;
}

interface VendorReviewRow {
  id: string;
  rating: number;
  comment_en: string | null;
  vendor_reply: string | null;
  created_at: string;
}

interface VendorCommissionRow {
  id: string;
  gross_amount_inr: number;
  commission_rate_pct: number;
  commission_amount_inr: number;
  vendor_net_inr: number;
  settlement_status: string;
}

export function VendorDashboardClient({
  supabaseReady,
  isAuthenticated,
  vendorId,
  vendorName,
  vendorStatus,
  initialServices,
  initialAvailability,
  initialBookings,
  initialCommissions,
  initialReviews,
}: {
  supabaseReady: boolean;
  isAuthenticated: boolean;
  vendorId: string | null;
  vendorName: string | null;
  vendorStatus: "none" | "pending" | "approved" | "rejected" | "suspended";
  initialServices: VendorServiceItem[];
  initialAvailability: VendorAvailabilityRow[];
  initialBookings: BookingRecord[];
  initialCommissions: VendorCommissionRow[];
  initialReviews: VendorReviewRow[];
}) {
  const { locale, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<VendorTab>("overview");
  const [services, setServices] = useState<VendorServiceItem[]>(initialServices);
  const [availability, setAvailability] =
    useState<VendorAvailabilityRow[]>(initialAvailability);
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [reviews, setReviews] = useState<VendorReviewRow[]>(initialReviews);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Add Service Form
  const [srvTitleEn, setSrvTitleEn] = useState("");
  const [srvTitleTa, setSrvTitleTa] = useState("");
  const [srvPrice, setSrvPrice] = useState("25000");
  const [srvUnit, setSrvUnit] = useState<"per_event" | "per_day" | "per_plate" | "per_hour">("per_event");

  // Availability Form
  const [availDate, setAvailDate] = useState("");
  const [availStatus, setAvailStatus] = useState<"available" | "blocked">("blocked");
  const [availNote, setAvailNote] = useState("");

  // Review Reply
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  // Support Form
  const [supportSubject, setSupportSubject] = useState("");
  const [supportMsg, setSupportMsg] = useState("");

  const totalGrossInr = initialCommissions.reduce(
    (sum, c) => sum + c.gross_amount_inr,
    0
  );
  const totalNetInr = initialCommissions.reduce(
    (sum, c) => sum + c.vendor_net_inr,
    0
  );
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : "—";

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/vendor/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleEn: srvTitleEn,
        titleTa: srvTitleTa || undefined,
        priceInr: Number(srvPrice) || 0,
        priceUnit: srvUnit,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Failed to create service.");
      return;
    }
    setServices((prev) => [data.service, ...prev]);
    setSrvTitleEn("");
    setSrvTitleTa("");
    setFeedback("Service package added.");
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/vendor/services?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== id));
    }
  }

  async function handleSaveAvailability(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/vendor/availability", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        availableDate: availDate,
        status: availStatus,
        note: availNote || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Failed to update availability.");
      return;
    }
    setAvailability((prev) => {
      const rest = prev.filter((a) => a.available_date !== availDate);
      return [...rest, data.slot].sort((a, b) =>
        a.available_date.localeCompare(b.available_date)
      );
    });
    setAvailDate("");
    setAvailNote("");
    setFeedback("Calendar updated.");
  }

  async function handleBookingDecision(
    bookingId: string,
    status: "accepted" | "rejected" | "completed" | "cancelled"
  ) {
    setFeedback(null);
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to update booking status.");
      return;
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
    );
    setFeedback(`Booking updated to ${status}.`);
  }

  async function handleStorageUpload(
    bucket: "vendor-media" | "vendor-documents",
    file: File | undefined
  ) {
    if (!file) return;
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !isAuthenticated) {
      setFeedback("Sign in with Supabase configured to upload files.");
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setFeedback("Authentication required for uploads.");
      return;
    }
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) {
      setFeedback(error.message);
      return;
    }
    setFeedback(`Uploaded to ${bucket}/${path}`);
  }

  async function handleReplySubmit(reviewId: string) {
    const reply = replyMap[reviewId]?.trim();
    if (!reply) return;
    const res = await fetch("/api/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId, vendorReply: reply }),
    });
    const data = await res.json();
    if (res.ok) {
      setReviews((prev) =>
        prev.map((r) => (r.id === reviewId ? { ...r, vendor_reply: reply } : r))
      );
      setFeedback("Reply posted.");
    } else {
      setFeedback(data.error ?? "Failed to post reply.");
    }
  }

  async function handleSupportSubmit(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/support", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roleContext: "vendor",
        subject: supportSubject,
        message: supportMsg,
      }),
    });
    const data = await res.json();
    if (res.ok) {
      setSupportSubject("");
      setSupportMsg("");
      setFeedback("Vendor support ticket submitted.");
    } else {
      setFeedback(data.error ?? "Failed to submit support ticket.");
    }
  }

  const tabs: {
    id: VendorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: t.vendorPortal.tabs.overview, icon: Store },
    { id: "profile", label: t.vendorPortal.tabs.profile, icon: ShieldCheck },
    { id: "services", label: t.vendorPortal.tabs.services, icon: Package },
    { id: "availability", label: t.vendorPortal.tabs.availability, icon: Calendar },
    { id: "bookings", label: t.vendorPortal.tabs.bookings, icon: CalendarCheck },
    { id: "earnings", label: t.vendorPortal.tabs.earnings, icon: IndianRupee },
    { id: "reviews", label: t.vendorPortal.tabs.reviews, icon: Star },
    { id: "support", label: t.vendorPortal.tabs.support, icon: LifeBuoy },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E6C4] px-3 py-1 text-[11px] font-semibold text-[#6E490E]">
            <Store className="h-3.5 w-3.5 text-[#7C1D26]" />
            <span>{vendorName ?? "HAVENTRA Vendor Studio"}</span>
          </span>
          <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1B1615]">
            {t.vendorPortal.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5F5551]">
            {t.vendorPortal.subtitle}
          </p>
        </div>

        <Link
          href="/vendor/register"
          className="inline-flex w-fit items-center rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white hover:bg-[#581219]"
        >
          {t.vendorPortal.registerCta}
        </Link>
      </div>

      {/* Approval Status Banner */}
      <div className="rounded-2xl border border-[#DFCDAE] bg-[#FFF8EB] p-4 text-xs text-[#6E490E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#7C1D26]" />
          <div>
            <p className="font-bold">
              {!supabaseReady || !isAuthenticated
                ? "Vendor Workspace Preview (Sign in to manage live records)"
                : `Approval Status: ${vendorStatus.toUpperCase()}`}
            </p>
            <p className="mt-0.5">{t.vendorPortal.approvalNotice}</p>
          </div>
        </div>
        {!isAuthenticated && (
          <Link
            href="/login?redirectTo=/vendor"
            className="shrink-0 rounded-lg bg-[#7C1D26] px-3 py-1.5 font-semibold text-white text-center"
          >
            {t.nav.signIn}
          </Link>
        )}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#DFCDAE] bg-white px-4 py-3 text-xs text-[#1B1615]">
          {feedback}
        </div>
      )}

      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#E8DBC5] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#7C1D26] text-white"
                  : "bg-white border border-[#E8DBC5] text-[#3F3735] hover:border-[#C8922A]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Booking Requests", value: `${bookings.length}`, hint: "Active & historical" },
            { label: "Services Listed", value: `${services.length}`, hint: "INR packages" },
            { label: "Net Earnings (INR)", value: formatINR(totalNetInr), hint: `Gross ${formatINR(totalGrossInr)}` },
            { label: "Customer Rating", value: avgRating, hint: `${reviews.length} reviews` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8DBC5] bg-white p-4"
            >
              <p className="text-xs font-medium text-[#5F5551]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#7C1D26]">
                {stat.value}
              </p>
              <p className="mt-1 text-[11px] text-[#8A7D77]">{stat.hint}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "profile" && (
        <div className="grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1B1615]">
              Upload Business Portfolio Photos
            </h2>
            <p className="text-xs text-[#5F5551]">
              Stored in public bucket <code>vendor-media/&lt;uid&gt;/</code> (JPG, PNG, WEBP up to 10MB).
            </p>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C8922A] bg-[#FCF9F2] p-4 text-xs font-semibold text-[#6E490E]">
              <Upload className="h-4 w-4" />
              <span>Select Photo to Upload</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) =>
                  handleStorageUpload("vendor-media", e.target.files?.[0])
                }
              />
            </label>
          </div>

          <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#1B1615]">
              Upload Verification Documents (Private)
            </h2>
            <p className="text-xs text-[#5F5551]">
              Stored in private bucket <code>vendor-documents/&lt;uid&gt;/</code> — accessible only to you and HAVENTRA approvers.
            </p>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#7C1D26] bg-[#FCF9F2] p-4 text-xs font-semibold text-[#7C1D26]">
              <Upload className="h-4 w-4" />
              <span>Select GST / Trade License (PDF/Image)</span>
              <input
                type="file"
                accept="application/pdf,image/jpeg,image/png"
                className="hidden"
                onChange={(e) =>
                  handleStorageUpload("vendor-documents", e.target.files?.[0])
                }
              />
            </label>
          </div>
        </div>
      )}

      {activeTab === "services" && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddService}
            className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-4"
          >
            <h2 className="text-sm font-bold text-[#1B1615] flex items-center gap-1.5">
              <Plus className="h-4 w-4 text-[#7C1D26]" />
              <span>Add Service Package (INR)</span>
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={srvTitleEn}
                onChange={(e) => setSrvTitleEn(e.target.value)}
                placeholder="Service Title (English)"
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              />
              <input
                type="text"
                value={srvTitleTa}
                onChange={(e) => setSrvTitleTa(e.target.value)}
                placeholder="Service Title (Tamil - Optional)"
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              />
              <input
                type="number"
                required
                min={0}
                value={srvPrice}
                onChange={(e) => setSrvPrice(e.target.value)}
                placeholder="Price (INR)"
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              />
              <select
                value={srvUnit}
                onChange={(e) =>
                  setSrvUnit(
                    e.target.value as "per_event" | "per_day" | "per_plate" | "per_hour"
                  )
                }
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              >
                <option value="per_event">Per Event</option>
                <option value="per_day">Per Day</option>
                <option value="per_plate">Per Plate</option>
                <option value="per_hour">Per Hour</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={!vendorId}
              className="rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Save Service Package
            </button>
          </form>

          <div className="space-y-3">
            {services.map((srv) => (
              <div
                key={srv.id}
                className="flex items-center justify-between rounded-2xl border border-[#E8DBC5] bg-white p-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#1B1615]">
                    {locale === "ta" && srv.title_ta ? srv.title_ta : srv.title_en}
                  </p>
                  <p className="text-xs text-[#5F5551]">
                    {formatINR(srv.price_inr)} • {srv.price_unit.replace("_", " ")}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteService(srv.id)}
                  className="rounded-lg p-2 text-[#8A7D77] hover:bg-rose-50 hover:text-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "availability" && (
        <div className="space-y-5">
          <form
            onSubmit={handleSaveAvailability}
            className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-4"
          >
            <h2 className="text-sm font-bold text-[#1B1615]">
              Manage Availability Calendar
            </h2>
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                type="date"
                required
                value={availDate}
                onChange={(e) => setAvailDate(e.target.value)}
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              />
              <select
                value={availStatus}
                onChange={(e) =>
                  setAvailStatus(e.target.value === "available" ? "available" : "blocked")
                }
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              >
                <option value="blocked">Block Date</option>
                <option value="available">Mark Available</option>
              </select>
              <input
                type="text"
                value={availNote}
                onChange={(e) => setAvailNote(e.target.value)}
                placeholder="Note (e.g. Offline booking)"
                className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <button
              type="submit"
              disabled={!vendorId}
              className="rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              Update Date Slot
            </button>
          </form>

          <div className="grid gap-3 sm:grid-cols-3">
            {availability.map((slot) => (
              <div
                key={slot.id}
                className="rounded-xl border border-[#E8DBC5] bg-white p-3 text-xs"
              >
                <p className="font-bold text-[#1B1615]">
                  {formatISTDate(slot.available_date, locale)}
                </p>
                <span className="mt-1 inline-block rounded bg-[#F5E6C4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#6E490E]">
                  {slot.status}
                </span>
                {slot.note && (
                  <p className="mt-1 text-[#5F5551]">{slot.note}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "bookings" && (
        <div className="space-y-3">
          {bookings.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6 text-xs text-[#5F5551]">
              No booking requests received yet.
            </div>
          ) : (
            bookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#E8DBC5] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="font-mono text-xs font-bold text-[#7C1D26]">
                    {b.booking_reference}
                  </span>
                  <p className="text-sm font-bold text-[#1B1615]">
                    {b.event_type} • {formatISTDate(b.event_date, locale)}
                  </p>
                  <p className="text-xs text-[#5F5551]">
                    {formatINR(b.total_amount_inr)} • Status: <strong>{b.status}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {b.status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleBookingDecision(b.id, "accepted")}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBookingDecision(b.id, "rejected")}
                        className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                      >
                        <XCircle className="h-3.5 w-3.5" /> Reject
                      </button>
                    </>
                  )}
                  {b.status === "accepted" && (
                    <button
                      type="button"
                      onClick={() => handleBookingDecision(b.id, "completed")}
                      className="rounded-lg bg-[#7C1D26] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "earnings" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { name: "Free Starter (Launch)", price: 0, note: "Active Thiruvarur launch tier" },
              { name: "Growth Pro", price: 999, note: "Priority search & reels boost" },
              { name: "Featured Elite", price: 2499, note: "Top district placement" },
            ].map((plan) => (
              <div
                key={plan.name}
                className="rounded-2xl border border-[#E8DBC5] bg-white p-4"
              >
                <p className="text-sm font-bold text-[#1B1615]">{plan.name}</p>
                <p className="mt-1 text-xl font-bold text-[#7C1D26]">
                  {formatINR(plan.price)}
                  <span className="text-xs font-normal text-[#5F5551]">/mo</span>
                </p>
                <p className="mt-1 text-xs text-[#5F5551]">{plan.note}</p>
              </div>
            ))}
          </div>

          <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5">
            <h2 className="text-sm font-bold text-[#1B1615] mb-3">
              Commission & Payout Ledger
            </h2>
            {initialCommissions.length === 0 ? (
              <p className="text-xs text-[#5F5551]">No commission entries yet.</p>
            ) : (
              <div className="space-y-2 text-xs">
                {initialCommissions.map((c) => (
                  <div
                    key={c.id}
                    className="flex items-center justify-between rounded-xl bg-[#FCF9F2] p-3"
                  >
                    <span>
                      Gross {formatINR(c.gross_amount_inr)} ({c.commission_rate_pct}% fee)
                    </span>
                    <span className="font-bold text-[#7C1D26]">
                      Net {formatINR(c.vendor_net_inr)} ({c.settlement_status})
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "reviews" && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6 text-xs text-[#5F5551]">
              No customer reviews yet.
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#E8DBC5] bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#6E490E]">
                    ★ {r.rating}/5
                  </span>
                  <span className="text-[11px] text-[#8A7D77]">
                    {formatISTDate(r.created_at, locale)}
                  </span>
                </div>
                <p className="text-xs text-[#1B1615]">{r.comment_en}</p>
                {r.vendor_reply ? (
                  <p className="rounded-lg bg-[#FCF9F2] p-2 text-xs text-[#5F5551]">
                    <strong>Your Reply:</strong> {r.vendor_reply}
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyMap[r.id] ?? ""}
                      onChange={(e) =>
                        setReplyMap((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      placeholder="Write a polite reply..."
                      className="flex-1 rounded-lg border border-[#DFCDAE] bg-[#FCF9F2] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(r.id)}
                      className="rounded-lg bg-[#7C1D26] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "support" && (
        <form
          onSubmit={handleSupportSubmit}
          className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-3 max-w-xl"
        >
          <h2 className="text-sm font-bold text-[#1B1615]">Vendor Support</h2>
          <input
            type="text"
            required
            minLength={4}
            value={supportSubject}
            onChange={(e) => setSupportSubject(e.target.value)}
            placeholder="Subject (e.g. Verification document review)"
            className="w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
          />
          <textarea
            rows={3}
            required
            minLength={10}
            value={supportMsg}
            onChange={(e) => setSupportMsg(e.target.value)}
            placeholder="Describe how HAVENTRA Partner Support can help..."
            className="w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
          />
          <button
            type="submit"
            disabled={!isAuthenticated}
            className="rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            Submit Support Ticket
          </button>
        </form>
      )}
    </div>
  );
}
