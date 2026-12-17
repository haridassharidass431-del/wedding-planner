"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FolderKanban,
  MapPin,
  Megaphone,
  Power,
  Star,
  XCircle,
} from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate } from "@/lib/utils/format";
import type { SupportTicketItem, VendorMediaItem } from "@/types/domain";

export interface AdminBookingFullRow {
  id: string;
  booking_reference: string;
  customer_id: string;
  vendor_id: string;
  event_type: string;
  district: string;
  event_date: string;
  total_amount_inr: number;
  status: string;
  customer_notes: string | null;
  vendor_notes: string | null;
  cancellation_reason: string | null;
  created_at: string;
}

export interface AdminCategoryRow {
  id: string;
  slug: string;
  name_en: string;
  name_ta: string;
  is_active: boolean;
}

export interface AdminLocationRow {
  id: string;
  state: string;
  district_slug: string;
  district_en: string;
  district_ta: string;
  town_en: string;
  town_ta: string;
  locality_en: string | null;
  pin_code: string | null;
  is_active: boolean;
}

export interface AdminReviewFullRow {
  id: string;
  vendor_id: string;
  rating: number;
  comment_en: string | null;
  vendor_reply: string | null;
  is_published: boolean;
  created_at: string;
}

export function AdminBookingsPanel({
  bookings: initialBookings,
  customerMap,
  vendorMap,
  onFeedback,
}: {
  bookings: AdminBookingFullRow[];
  customerMap: Record<string, { full_name: string | null; email: string | null }>;
  vendorMap: Record<
    string,
    { business_name_en: string; category: string; district: string }
  >;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();
  const [bookings, setBookings] = useState(initialBookings);
  const [statusFilter, setStatusFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [dateFilter, setDateFilter] = useState("");
  const [query, setQuery] = useState("");
  const [disputeBookingId, setDisputeBookingId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState("");

  const filteredBookings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter && b.status !== statusFilter) return false;
      if (dateFilter && b.event_date !== dateFilter) return false;
      const v = vendorMap[b.vendor_id];
      if (categoryFilter && v?.category !== categoryFilter) return false;
      if (q) {
        const c = customerMap[b.customer_id];
        const hay = `${b.booking_reference} ${b.district} ${
          v?.business_name_en ?? ""
        } ${c?.full_name ?? ""} ${c?.email ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [bookings, statusFilter, categoryFilter, dateFilter, query, vendorMap, customerMap]);

  async function handleAdminBookingUpdate(
    bookingId: string,
    status: "cancelled" | "completed" | "rejected",
    reason?: string
  ) {
    onFeedback(null);
    const res = await fetch(`/api/bookings/${bookingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status,
        cancellationReason: reason || `Admin resolution: ${status}`,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Unable to update booking status.");
      return;
    }
    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status,
              cancellation_reason: reason ?? b.cancellation_reason,
            }
          : b
      )
    );
    setDisputeBookingId(null);
    setDisputeReason("");
    onFeedback(`Booking updated to ${status} and logged.`);
  }

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-[#C9A24A]/35 bg-white p-4 sm:grid-cols-4">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ref, vendor, customer..."
          className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
        />
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
        >
          <option value="">All Categories</option>
          {EVENT_CATEGORIES.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nameEn}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
        </select>
        <input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
          className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
        />
      </div>

      {/* Results */}
      <div className="space-y-3">
        {filteredBookings.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-6 text-xs text-[#5E524C]">
            No bookings match the selected filters.
          </div>
        ) : (
          filteredBookings.map((b) => {
            const cust = customerMap[b.customer_id];
            const vend = vendorMap[b.vendor_id];
            return (
              <div
                key={b.id}
                className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2.5 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-bold text-[#8B1428]">
                        {b.booking_reference}
                      </span>
                      <span className="rounded-full bg-[#FFF3D6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                        {b.status}
                      </span>
                    </div>
                    <p className="font-bold text-[#29221E]">
                      {b.event_type} • {formatISTDate(b.event_date, locale)} •{" "}
                      {b.district}
                    </p>
                    <p className="text-[#5E524C]">
                      <strong>Customer:</strong>{" "}
                      {cust?.full_name || cust?.email || b.customer_id.slice(0, 8)} •{" "}
                      <strong>Vendor:</strong>{" "}
                      {vend?.business_name_en || b.vendor_id.slice(0, 8)} (
                      {vend?.category ?? "event"})
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-[#8B1428] mr-2">
                      {formatINR(b.total_amount_inr)}
                    </span>
                    {(b.status === "pending" || b.status === "accepted") && (
                      <button
                        type="button"
                        onClick={() =>
                          setDisputeBookingId(
                            disputeBookingId === b.id ? null : b.id
                          )
                        }
                        className="min-h-[36px] rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 font-semibold text-rose-800"
                      >
                        Resolve / Cancel
                      </button>
                    )}
                    {b.status === "accepted" && (
                      <button
                        type="button"
                        onClick={() => handleAdminBookingUpdate(b.id, "completed")}
                        className="min-h-[36px] rounded-lg bg-[#8B1428] px-3 py-1.5 font-semibold text-white"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                </div>

                {disputeBookingId === b.id && (
                  <div className="flex flex-col sm:flex-row gap-2 border-t border-[#EAD9BF] pt-2.5">
                    <input
                      type="text"
                      value={disputeReason}
                      onChange={(e) => setDisputeReason(e.target.value)}
                      placeholder="Dispute / cancellation reason for audit log..."
                      className="min-h-[38px] flex-1 rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        handleAdminBookingUpdate(b.id, "cancelled", disputeReason)
                      }
                      className="min-h-[38px] rounded-xl bg-rose-700 px-3.5 py-1.5 font-semibold text-white"
                    >
                      Confirm Cancellation
                    </button>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export function AdminCategoriesAndLocationsPanel({
  eventCategories: initialEvents,
  serviceCategories: initialServices,
  locations: initialLocations,
  onFeedback,
}: {
  eventCategories: AdminCategoryRow[];
  serviceCategories: AdminCategoryRow[];
  locations: AdminLocationRow[];
  onFeedback: (msg: string | null) => void;
}) {
  const [eventCats, setEventCats] = useState(initialEvents);
  const [serviceCats, setServiceCats] = useState(initialServices);
  const [locations, setLocations] = useState(initialLocations);

  const [catKind, setCatKind] = useState<"event" | "service">("event");
  const [catSlug, setCatSlug] = useState("");
  const [catNameEn, setCatNameEn] = useState("");
  const [catNameTa, setCatNameTa] = useState("");

  const [locDistrictSlug, setLocDistrictSlug] = useState("thiruvarur");
  const [locTownEn, setLocTownEn] = useState("");
  const [locTownTa, setLocTownTa] = useState("");
  const [locLocalityEn, setLocLocalityEn] = useState("");
  const [locPin, setLocPin] = useState("");

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    onFeedback(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: catKind,
        slug: catSlug,
        nameEn: catNameEn,
        nameTa: catNameTa,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to add category.");
      return;
    }
    if (catKind === "event") {
      setEventCats((prev) => [...prev, data.category]);
    } else {
      setServiceCats((prev) => [...prev, data.category]);
    }
    setCatSlug("");
    setCatNameEn("");
    setCatNameTa("");
    onFeedback(`Category "${data.category.name_en}" saved.`);
  }

  async function toggleCategory(kind: "event" | "service", row: AdminCategoryRow) {
    const res = await fetch("/api/admin/categories", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, id: row.id, isActive: !row.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.category) {
      const updater = (prev: AdminCategoryRow[]) =>
        prev.map((c) => (c.id === row.id ? data.category : c));
      if (kind === "event") setEventCats(updater);
      else setServiceCats(updater);
      onFeedback("Category visibility updated.");
    }
  }

  async function handleAddLocation(e: React.FormEvent) {
    e.preventDefault();
    onFeedback(null);
    const dist = TAMIL_NADU_DISTRICTS.find((d) => d.slug === locDistrictSlug);
    if (!dist) return;

    const res = await fetch("/api/admin/locations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        country: "India",
        state: "Tamil Nadu",
        districtSlug: dist.slug,
        districtEn: dist.nameEn,
        districtTa: dist.nameTa,
        townEn: locTownEn,
        townTa: locTownTa,
        localityEn: locLocalityEn || undefined,
        pinCode: locPin || undefined,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to add location.");
      return;
    }
    setLocations((prev) => [data.location, ...prev]);
    setLocTownEn("");
    setLocTownTa("");
    setLocLocalityEn("");
    setLocPin("");
    onFeedback(`Location "${data.location.town_en}" added.`);
  }

  async function toggleLocation(loc: AdminLocationRow) {
    const res = await fetch("/api/admin/locations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: loc.id, isActive: !loc.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.location) {
      setLocations((prev) =>
        prev.map((l) => (l.id === loc.id ? data.location : l))
      );
      onFeedback("Location status updated.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Categories */}
      <div className="grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
            <FolderKanban className="h-4 w-4 text-[#8B1428]" />
            <span>Add Event or Vendor Service Category</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={catKind}
              onChange={(e) =>
                setCatKind(e.target.value === "service" ? "service" : "event")
              }
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            >
              <option value="event">Event Category</option>
              <option value="service">Vendor Service Category</option>
            </select>
            <input
              type="text"
              required
              pattern="[a-z0-9-]+"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="slug (e.g. mehandi-artists)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              placeholder="English Name"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={catNameTa}
              onChange={(e) => setCatNameTa(e.target.value)}
              placeholder="Tamil Name (தமிழ்)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
          >
            Save Category
          </button>
        </form>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#29221E]">
            Active Event & Vendor Categories
          </h3>
          <div className="max-h-60 overflow-y-auto space-y-2">
            {[
              ...eventCats.map((c) => ({ ...c, kind: "event" as const })),
              ...serviceCats.map((c) => ({ ...c, kind: "service" as const })),
            ].map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
              >
                <div>
                  <span className="rounded bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14] mr-2">
                    {c.kind}
                  </span>
                  <strong>{c.name_en}</strong> ({c.name_ta})
                </div>
                <button
                  type="button"
                  onClick={() => toggleCategory(c.kind, c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#C9A24A]/45 bg-white px-2.5 py-1 font-semibold"
                >
                  <Power className="h-3 w-3" />
                  {c.is_active ? "Active" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tamil Nadu Locations */}
      <div className="grid gap-5 lg:grid-cols-2">
        <form
          onSubmit={handleAddLocation}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
        >
          <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
            <MapPin className="h-4 w-4 text-[#8B1428]" />
            <span>Add Tamil Nadu Town / Locality</span>
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={locDistrictSlug}
              onChange={(e) => setLocDistrictSlug(e.target.value)}
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm sm:col-span-2"
            >
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.nameEn} ({d.nameTa})
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              value={locTownEn}
              onChange={(e) => setLocTownEn(e.target.value)}
              placeholder="Town / City (English)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
            <input
              type="text"
              required
              value={locTownTa}
              onChange={(e) => setLocTownTa(e.target.value)}
              placeholder="Town / City (Tamil)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={locLocalityEn}
              onChange={(e) => setLocLocalityEn(e.target.value)}
              placeholder="Locality (Optional)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
            <input
              type="text"
              maxLength={6}
              value={locPin}
              onChange={(e) => setLocPin(e.target.value.replace(/[^0-9]/g, ""))}
              placeholder="PIN Code (e.g. 610001)"
              className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
          >
            Add Location
          </button>
        </form>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#29221E]">
            Configured Tamil Nadu Locations ({locations.length})
          </h3>
          <div className="max-h-60 overflow-y-auto space-y-2">
            {locations.map((loc) => (
              <div
                key={loc.id}
                className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
              >
                <div>
                  <strong>{loc.town_en}</strong>
                  {loc.locality_en ? `, ${loc.locality_en}` : ""} •{" "}
                  {loc.district_en}
                  {loc.pin_code ? ` (${loc.pin_code})` : ""}
                </div>
                <button
                  type="button"
                  onClick={() => toggleLocation(loc)}
                  className="rounded-lg border border-[#C9A24A]/45 bg-white px-2.5 py-1 font-semibold"
                >
                  {loc.is_active ? "Enabled" : "Disabled"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AdminContentModerationPanel({
  mediaQueue,
  reviews: initialReviews,
  tickets,
  vendorNameMap,
  onMediaDecision,
  onTicketReplyChange,
  ticketReplyMap,
  onResolveTicket,
  onFeedback,
}: {
  mediaQueue: VendorMediaItem[];
  reviews: AdminReviewFullRow[];
  tickets: SupportTicketItem[];
  vendorNameMap: Record<string, string>;
  onMediaDecision: (id: string, decision: "approved" | "rejected") => void;
  ticketReplyMap: Record<string, string>;
  onTicketReplyChange: (ticketId: string, val: string) => void;
  onResolveTicket: (ticketId: string) => void;
  onFeedback: (msg: string | null) => void;
}) {
  const [reviews, setReviews] = useState(initialReviews);
  const [annAudience, setAnnAudience] = useState<"vendors" | "customers" | "all">(
    "vendors"
  );
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  async function toggleReviewPublished(r: AdminReviewFullRow) {
    onFeedback(null);
    const res = await fetch("/api/admin/reviews", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reviewId: r.id, isPublished: !r.is_published }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to update review visibility.");
      return;
    }
    setReviews((prev) =>
      prev.map((item) =>
        item.id === r.id ? { ...item, is_published: !r.is_published } : item
      )
    );
    onFeedback(
      !r.is_published ? "Review published." : "Inappropriate review hidden."
    );
  }

  async function handleSendAnnouncement(e: React.FormEvent) {
    e.preventDefault();
    onFeedback(null);
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        audience: annAudience,
        titleEn: annTitle,
        bodyEn: annBody,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to send announcement.");
      return;
    }
    setAnnTitle("");
    setAnnBody("");
    onFeedback(`Announcement delivered to ${data.recipients} accounts.`);
  }

  return (
    <div className="space-y-6">
      {/* Photo Moderation */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-[#29221E]">
          Vendor & Mahal Photograph Moderation ({mediaQueue.length})
        </h2>
        {mediaQueue.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 text-xs text-[#5E524C]">
            No uploaded photos in queue.
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {mediaQueue.map((m) => (
              <div
                key={m.id}
                className="overflow-hidden rounded-2xl border border-[#C9A24A]/35 bg-white flex flex-col"
              >
                <div className="relative h-44 w-full bg-[#FFF8EC]">
                  {m.public_url && (
                    <Image
                      src={m.public_url}
                      alt={m.caption_en ?? "Vendor photo"}
                      fill
                      sizes="320px"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-2.5 top-2.5 rounded-full bg-[#29221E]/85 px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#FFF8EC]">
                    {m.moderation_status}
                  </span>
                </div>
                <div className="p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-[#29221E] truncate">
                    {vendorNameMap[m.vendor_id] ?? m.vendor_id.slice(0, 8)}
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onMediaDecision(m.id, "approved")}
                      className="min-h-[36px] flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-700 py-1.5 font-semibold text-white"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => onMediaDecision(m.id, "rejected")}
                      className="min-h-[36px] flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-rose-700 py-1.5 font-semibold text-white"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Review Moderation */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
        <h2 className="text-sm font-bold text-[#29221E]">
          Customer Reviews Moderation ({reviews.length})
        </h2>
        {reviews.length === 0 ? (
          <p className="text-[#5E524C]">No customer reviews submitted yet.</p>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
            >
              <div className="min-w-0 flex-1">
                <p className="font-bold text-[#29221E] inline-flex items-center gap-1.5">
                  <Star className="h-3.5 w-3.5 fill-[#C9A24A] text-[#C9A24A]" />
                  {r.rating}/5 • {vendorNameMap[r.vendor_id] ?? "Vendor"}
                </p>
                <p className="mt-0.5 text-[#5E524C]">{r.comment_en}</p>
              </div>
              <button
                type="button"
                onClick={() => toggleReviewPublished(r)}
                className={`min-h-[36px] inline-flex items-center gap-1 rounded-lg px-3 py-1 font-semibold ${
                  r.is_published
                    ? "border border-rose-300 bg-white text-rose-700"
                    : "bg-emerald-700 text-white"
                }`}
              >
                {r.is_published ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" /> Hide Review
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Restore
                  </>
                )}
              </button>
            </div>
          ))
        )}
      </div>

      {/* Broadcast Official Announcement */}
      <form
        onSubmit={handleSendAnnouncement}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3"
      >
        <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
          <Megaphone className="h-4 w-4 text-[#8B1428]" />
          <span>Broadcast Homepage / Partner Announcement</span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <select
            value={annAudience}
            onChange={(e) =>
              setAnnAudience(
                e.target.value as "vendors" | "customers" | "all"
              )
            }
            className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
          >
            <option value="vendors">Vendors Only</option>
            <option value="customers">Customers Only</option>
            <option value="all">All Active Users</option>
          </select>
          <input
            type="text"
            required
            minLength={4}
            value={annTitle}
            onChange={(e) => setAnnTitle(e.target.value)}
            placeholder="Announcement Title"
            className="min-h-[42px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs sm:col-span-2"
          />
        </div>
        <textarea
          rows={2}
          required
          minLength={10}
          value={annBody}
          onChange={(e) => setAnnBody(e.target.value)}
          placeholder="Official Tamil Nadu launch update or policy notice..."
          className="w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] p-3 text-xs"
        />
        <button
          type="submit"
          className="min-h-[40px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white"
        >
          Send Announcement
        </button>
      </form>

      {/* Support & Complaints Tickets */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-[#29221E]">
          Support Tickets & Complaints ({tickets.length})
        </h2>
        {tickets.length === 0 ? (
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 text-xs text-[#5E524C]">
            No open complaints or support tickets.
          </div>
        ) : (
          tickets.map((tk) => (
            <div
              key={tk.id}
              className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2 text-xs"
            >
              <div className="flex items-center justify-between">
                <strong>
                  {tk.subject} ({tk.role_context})
                </strong>
                <span className="rounded bg-[#FFF3D6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                  {tk.status}
                </span>
              </div>
              <p className="text-[#5E524C]">{tk.message}</p>
              {tk.admin_response ? (
                <p className="rounded bg-[#FFF8EC] p-2">
                  <strong>Resolved:</strong> {tk.admin_response}
                </p>
              ) : (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={ticketReplyMap[tk.id] ?? ""}
                    onChange={(e) => onTicketReplyChange(tk.id, e.target.value)}
                    placeholder="Write admin response..."
                    className="flex-1 rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-2.5 py-1.5"
                  />
                  <button
                    type="button"
                    onClick={() => onResolveTicket(tk.id)}
                    className="rounded-lg bg-[#8B1428] px-3 py-1.5 font-semibold text-white"
                  >
                    Resolve
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
