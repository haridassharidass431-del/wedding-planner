"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Bell,
  Calendar,
  CalendarCheck,
  CheckCheck,
  Clock,
  IndianRupee,
  LifeBuoy,
  Megaphone,
  MessageSquare,
  Package,
  ShieldCheck,
  Star,
  Store,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDate, formatISTDateTime } from "@/lib/utils/format";
import type {
  BookingRecord,
  NotificationItem,
  ServicePackageItem,
  VendorMediaItem,
  VendorServiceItem,
  VendorSummary,
  VendorVerificationItem,
} from "@/types/domain";
import {
  VendorAvailabilityCalendar,
  type VendorAvailabilitySlot,
} from "./VendorAvailabilityCalendar";
import {
  VendorBookingsTab,
  type VendorBookingHistoryEntry,
} from "./VendorBookingsTab";
import { VendorBusinessProfileTab } from "./VendorBusinessProfileTab";
import { VendorServicesTab } from "./VendorServicesTab";

type VendorTab =
  | "overview"
  | "enquiries"
  | "bookings"
  | "services"
  | "availability"
  | "profile"
  | "earnings"
  | "reviews"
  | "notifications"
  | "support";

const VALID_TABS: VendorTab[] = [
  "overview",
  "enquiries",
  "bookings",
  "services",
  "availability",
  "profile",
  "earnings",
  "reviews",
  "notifications",
  "support",
];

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
  ownerFullName,
  initialVendor,
  initialServices,
  initialPackages,
  initialMedia,
  initialVerifications,
  initialAvailability,
  initialBookings,
  bookingHistoryMap = {},
  initialCommissions,
  initialReviews,
  initialNotifications = [],
}: {
  supabaseReady: boolean;
  isAuthenticated: boolean;
  ownerFullName: string;
  initialVendor: VendorSummary | null;
  initialServices: VendorServiceItem[];
  initialPackages: ServicePackageItem[];
  initialMedia: VendorMediaItem[];
  initialVerifications: VendorVerificationItem[];
  initialAvailability: VendorAvailabilitySlot[];
  initialBookings: BookingRecord[];
  bookingHistoryMap?: Record<string, VendorBookingHistoryEntry[]>;
  initialCommissions: VendorCommissionRow[];
  initialReviews: VendorReviewRow[];
  initialNotifications?: NotificationItem[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();

  const tabParam = searchParams.get("tab") as VendorTab | null;
  const bookingRefParam = searchParams.get("ref") ?? "";
  const activeTab: VendorTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "overview";

  const [vendor, setVendor] = useState<VendorSummary | null>(initialVendor);
  const [services, setServices] = useState<VendorServiceItem[]>(initialServices);
  const [packages, setPackages] = useState<ServicePackageItem[]>(initialPackages);
  const [mediaList, setMediaList] = useState<VendorMediaItem[]>(initialMedia);
  const [verifications, setVerifications] =
    useState<VendorVerificationItem[]>(initialVerifications);
  const [availability, setAvailability] =
    useState<VendorAvailabilitySlot[]>(initialAvailability);
  const [bookings, setBookings] = useState<BookingRecord[]>(initialBookings);
  const [reviews, setReviews] = useState<VendorReviewRow[]>(initialReviews);
  const [notifications, setNotifications] =
    useState<NotificationItem[]>(initialNotifications);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [replyMap, setReplyMap] = useState<Record<string, string>>({});
  const [supportSubject, setSupportSubject] = useState(
    bookingRefParam ? `Booking contact desk (${bookingRefParam})` : ""
  );
  const [supportMsg, setSupportMsg] = useState("");

  function selectTab(tab: VendorTab) {
    router.replace(`/vendor?tab=${tab}`, { scroll: false });
  }

  const vendorStatus = vendor?.approval_status ?? "none";
  const todayStr = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const pendingBookings = bookings.filter((b) => b.status === "pending");
  const acceptedBookings = bookings.filter((b) => b.status === "accepted");
  const completedBookings = bookings.filter((b) => b.status === "completed");
  const upcomingEvents = acceptedBookings
    .filter((b) => b.event_date >= todayStr)
    .sort((a, b) => a.event_date.localeCompare(b.event_date));

  const unreadNotifs = notifications.filter((n) => !n.is_read).length;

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

  async function handleMarkAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setNotifications((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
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
      setFeedback(locale === "ta" ? "பதில் சேமிக்கப்பட்டது." : "Reply posted.");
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
      setFeedback(
        locale === "ta"
          ? "உதவி கோரிக்கை அனுப்பப்பட்டது."
          : "Vendor support ticket submitted."
      );
    } else {
      setFeedback(data.error ?? "Failed to submit support ticket.");
    }
  }

  const primaryTabs: {
    id: VendorTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "overview", label: t.nav.vendorDashboard, icon: Store },
    {
      id: "enquiries",
      label: `${t.nav.vendorEnquiries}${
        pendingBookings.length > 0 ? ` (${pendingBookings.length})` : ""
      }`,
      icon: MessageSquare,
    },
    { id: "bookings", label: t.nav.bookings, icon: CalendarCheck },
    { id: "services", label: t.nav.vendorServices, icon: Package },
    { id: "availability", label: t.vendorPortal.tabs.availability, icon: Calendar },
    { id: "profile", label: t.vendorPortal.tabs.profile, icon: ShieldCheck },
    { id: "reviews", label: t.vendorPortal.tabs.reviews, icon: Star },
    {
      id: "notifications",
      label: `${t.nav.notifications}${
        unreadNotifs > 0 ? ` (${unreadNotifs})` : ""
      }`,
      icon: Bell,
    },
    { id: "earnings", label: t.vendorPortal.tabs.earnings, icon: IndianRupee },
    { id: "support", label: t.vendorPortal.tabs.support, icon: LifeBuoy },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3D6] px-3 py-1 text-[11px] font-semibold text-[#7A5B14]">
            <Store className="h-3.5 w-3.5 text-[#8B1428]" />
            <span>
              {vendor?.business_name_en ?? "HAVENTRA Vendor Studio"}
            </span>
          </span>
          <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#29221E]">
            {t.vendorPortal.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#5E524C]">
            {t.vendorPortal.subtitle}
          </p>
        </div>

        <Link
          href="/vendor/register"
          className="min-h-[42px] inline-flex w-fit items-center rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
        >
          {t.vendorPortal.registerCta}
        </Link>
      </div>

      {/* Clear Approval Banner */}
      <div className="rounded-2xl border border-[#C9A24A]/50 bg-[#FFF8EB] p-4 text-xs text-[#7A5B14] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#8B1428]" />
          <div>
            <p className="font-bold">
              {!supabaseReady || !isAuthenticated
                ? locale === "ta"
                  ? "உங்கள் விற்பனையாளர் பக்கத்தை நிர்வகிக்க உள்நுழையவும்"
                  : "Sign in to manage your live business bookings, calendar, and photos"
                : `${locale === "ta" ? "ஒப்புதல் நிலை" : "Approval Status"}: ${vendorStatus.toUpperCase()}`}
            </p>
            <p className="mt-0.5">
              {vendorStatus === "approved"
                ? locale === "ta"
                  ? "உங்கள் வணிகம் HAVENTRA-வில் சரிபார்க்கப்பட்டு பொதுவில் பட்டியலிடப்பட்டுள்ளது."
                  : "Your business is Admin-approved and publicly visible across Customer discovery."
                : t.vendorPortal.approvalNotice}
            </p>
          </div>
        </div>
        {!isAuthenticated ? (
          <Link
            href="/login?redirectTo=/vendor"
            className="min-h-[40px] inline-flex items-center justify-center shrink-0 rounded-xl bg-[#8B1428] px-4 py-2 font-semibold text-white"
          >
            {t.nav.signIn}
          </Link>
        ) : vendorStatus === "none" ? (
          <Link
            href="/vendor/register"
            className="min-h-[40px] inline-flex items-center justify-center shrink-0 rounded-xl bg-[#8B1428] px-4 py-2 font-semibold text-white"
          >
            {locale === "ta" ? "இப்போதே பதிவு செய்க" : "Register Business →"}
          </Link>
        ) : null}
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#C9A24A]/50 bg-white px-4 py-3 text-xs font-medium text-[#29221E]">
          {feedback}
        </div>
      )}

      {/* Navigation Pills */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#C9A24A]/35 pb-3">
        {primaryTabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#8B1428] text-white"
                  : "bg-white border border-[#C9A24A]/35 text-[#29221E] hover:border-[#C9A24A]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. VENDOR DASHBOARD OVERVIEW */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          {/* 6 Core Dashboard Metrics */}
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-3">
            {[
              {
                label: locale === "ta" ? "மொத்த விசாரணைகள்" : "Total Enquiries",
                value: String(bookings.length),
                hint: `${services.length} services • ${packages.length} packages`,
                tab: "enquiries" as VendorTab,
              },
              {
                label: locale === "ta" ? "புதிய கோரிக்கைகள்" : "New Booking Requests",
                value: String(pendingBookings.length),
                hint: locale === "ta" ? "பதில் காத்திருக்கிறது" : "Awaiting your decision",
                tab: "enquiries" as VendorTab,
              },
              {
                label: locale === "ta" ? "ஏற்றுக்கொண்ட முன்பதிவு" : "Accepted Bookings",
                value: String(acceptedBookings.length),
                hint: `${formatINR(totalNetInr)} net settled`,
                tab: "bookings" as VendorTab,
              },
              {
                label: locale === "ta" ? "நிறைவடைந்தவை" : "Completed Bookings",
                value: String(completedBookings.length),
                hint: `Gross ${formatINR(totalGrossInr)}`,
                tab: "bookings" as VendorTab,
              },
              {
                label: locale === "ta" ? "வரவிருக்கும் நிகழ்வுகள்" : "Upcoming Events",
                value: String(upcomingEvents.length),
                hint: upcomingEvents[0]
                  ? `Next: ${formatISTDate(upcomingEvents[0].event_date, locale)}`
                  : locale === "ta"
                  ? "வரவிருக்கும் நிகழ்வுகள் இல்லை"
                  : "No upcoming dates",
                tab: "availability" as VendorTab,
              },
              {
                label: locale === "ta" ? "வாடிக்கையாளர் மதிப்பீடு" : "Customer Reviews",
                value: reviews.length > 0 ? `${avgRating} ★` : "0",
                hint: `${reviews.length} verified review${reviews.length === 1 ? "" : "s"}`,
                tab: "reviews" as VendorTab,
              },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => selectTab(stat.tab)}
                className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 text-left transition hover:border-[#8B1428]"
              >
                <p className="text-xs font-medium text-[#5E524C]">{stat.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#8B1428]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] text-[#8A7D77] truncate">
                  {stat.hint}
                </p>
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Upcoming Events */}
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#29221E]">
                  {locale === "ta" ? "வரவிருக்கும் நிகழ்வுகள்" : "Upcoming Confirmed Events"}
                </h2>
                <button
                  type="button"
                  onClick={() => selectTab("bookings")}
                  className="text-xs font-semibold text-[#8B1428] hover:underline"
                >
                  {locale === "ta" ? "அனைத்தும் →" : "Manage →"}
                </button>
              </div>
              {upcomingEvents.length === 0 ? (
                <p className="text-xs text-[#5E524C]">
                  {locale === "ta"
                    ? "வரவிருக்கும் உறுதி செய்யப்பட்ட நிகழ்வுகள் இல்லை."
                    : "No upcoming confirmed events scheduled yet."}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {upcomingEvents.slice(0, 4).map((ev) => (
                    <div
                      key={ev.id}
                      className="flex items-center justify-between rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] p-3 text-xs"
                    >
                      <div>
                        <p className="font-bold text-[#29221E]">
                          {ev.event_type} • {formatISTDate(ev.event_date, locale)}
                        </p>
                        <p className="text-[#5E524C]">
                          {ev.booking_reference} • {ev.district}
                          {ev.guest_count ? ` • ${ev.guest_count} guests` : ""}
                        </p>
                      </div>
                      <span className="font-bold text-[#8B1428]">
                        {formatINR(ev.total_amount_inr)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Notifications & Admin Announcements */}
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-1.5">
                  <Megaphone className="h-4 w-4 text-[#8B1428]" />
                  <span>
                    {locale === "ta"
                      ? "அறிவிப்புகள் & நிர்வாகச் செய்திகள்"
                      : "Alerts & Admin Announcements"}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => selectTab("notifications")}
                  className="text-xs font-semibold text-[#8B1428] hover:underline"
                >
                  {locale === "ta" ? "அனைத்தும் →" : "View all →"}
                </button>
              </div>

              {notifications.length === 0 ? (
                <p className="text-xs text-[#5E524C]">
                  {locale === "ta"
                    ? "புதிய முன்பதிவு அறிவிப்புகள் அல்லது நிர்வாகச் செய்திகள் இங்கே தோன்றும்."
                    : "Booking notifications and official HAVENTRA Admin announcements appear here."}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {notifications.slice(0, 4).map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl border p-3 text-xs ${
                        n.is_read
                          ? "border-[#EAD9BF] bg-[#FFF8EC]"
                          : "border-[#C9A24A] bg-[#FFF8EB]"
                      }`}
                    >
                      <p className="font-bold text-[#29221E]">
                        {locale === "ta" && n.title_ta ? n.title_ta : n.title_en}
                      </p>
                      <p className="mt-0.5 text-[#5E524C]">
                        {locale === "ta" && n.body_ta ? n.body_ta : n.body_en}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2 & 5. ENQUIRIES & BOOKING MANAGEMENT */}
      {(activeTab === "enquiries" || activeTab === "bookings") && (
        <VendorBookingsTab
          mode={activeTab}
          bookings={bookings}
          historyMap={bookingHistoryMap}
          onBookingsChange={setBookings}
          onDateBooked={(date, status, note) =>
            setAvailability((prev) => {
              const rest = prev.filter((a) => a.available_date !== date);
              return [
                ...rest,
                {
                  id: `${date}-${status}`,
                  available_date: date,
                  status,
                  note,
                },
              ].sort((a, b) => a.available_date.localeCompare(b.available_date));
            })
          }
          onFeedback={setFeedback}
        />
      )}

      {/* 4. SERVICES & PACKAGES */}
      {activeTab === "services" && (
        <VendorServicesTab
          vendorId={vendor?.id ?? null}
          isAuthenticated={isAuthenticated}
          services={services}
          packages={packages}
          mediaList={mediaList}
          onServicesChange={setServices}
          onPackagesChange={setPackages}
          onMediaAdded={(item) => setMediaList((prev) => [item, ...prev])}
          onFeedback={setFeedback}
        />
      )}

      {/* 6. AVAILABILITY CALENDAR */}
      {activeTab === "availability" && (
        <VendorAvailabilityCalendar
          vendorId={vendor?.id ?? null}
          availability={availability}
          onSlotSaved={(slot) =>
            setAvailability((prev) => {
              const rest = prev.filter(
                (a) => a.available_date !== slot.available_date
              );
              return [...rest, slot].sort((a, b) =>
                a.available_date.localeCompare(b.available_date)
              );
            })
          }
          onFeedback={setFeedback}
        />
      )}

      {/* 3. BUSINESS PROFILE, PHOTOS & KYC */}
      {activeTab === "profile" && (
        <VendorBusinessProfileTab
          vendor={vendor}
          ownerFullName={ownerFullName}
          isAuthenticated={isAuthenticated}
          mediaList={mediaList}
          verifications={verifications}
          onVendorUpdated={setVendor}
          onMediaChange={setMediaList}
          onVerificationAdded={(item) =>
            setVerifications((prev) => [item, ...prev])
          }
          onFeedback={setFeedback}
        />
      )}

      {/* 7a. REVIEWS */}
      {activeTab === "reviews" && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-6 text-xs text-[#5E524C]">
              {locale === "ta"
                ? "வாடிக்கையாளர் மதிப்பீடுகள் இன்னும் இல்லை."
                : "No customer reviews yet."}
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#7A5B14]">
                    ★ {r.rating}/5
                  </span>
                  <span className="text-[11px] text-[#8A7D77]">
                    {formatISTDate(r.created_at, locale)}
                  </span>
                </div>
                <p className="text-xs text-[#29221E]">{r.comment_en}</p>
                {r.vendor_reply ? (
                  <p className="rounded-lg bg-[#FFF8EC] p-2 text-xs text-[#5E524C]">
                    <strong>{locale === "ta" ? "உங்கள் பதில்:" : "Your Reply:"}</strong>{" "}
                    {r.vendor_reply}
                  </p>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyMap[r.id] ?? ""}
                      onChange={(e) =>
                        setReplyMap((prev) => ({ ...prev, [r.id]: e.target.value }))
                      }
                      placeholder={
                        locale === "ta"
                          ? "நன்றி பதில் எழுதுக..."
                          : "Write a thank-you reply..."
                      }
                      className="flex-1 rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleReplySubmit(r.id)}
                      className="rounded-lg bg-[#8B1428] px-3 py-1.5 text-xs font-semibold text-white"
                    >
                      {locale === "ta" ? "அனுப்பு" : "Reply"}
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* 7b. NOTIFICATIONS & ADMIN ANNOUNCEMENTS */}
      {activeTab === "notifications" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#29221E]">
              {locale === "ta"
                ? "முன்பதிவு அறிவிப்புகள் & நிர்வாக அறிவிப்புகள்"
                : "Booking Notifications & Admin Announcements"}
            </h2>
            {unreadNotifs > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="min-h-[36px] inline-flex items-center gap-1.5 rounded-xl border border-[#C9A24A]/50 bg-white px-3 py-1.5 text-xs font-semibold text-[#29221E]"
              >
                <CheckCheck className="h-3.5 w-3.5" />
                <span>Mark all read</span>
              </button>
            )}
          </div>

          {notifications.length === 0 ? (
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-6 text-xs text-[#5E524C]">
              {locale === "ta"
                ? "புதிய அறிவிப்புகள் எதுவும் இல்லை."
                : "No notifications or admin announcements yet."}
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`rounded-2xl border p-4 ${
                    n.is_read
                      ? "border-[#C9A24A]/35 bg-white"
                      : "border-[#C9A24A] bg-[#FFF8EB]"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#29221E]">
                      <span className="rounded bg-[#FFF3D6] px-2 py-0.5 text-[10px] uppercase text-[#7A5B14]">
                        {n.category === "system" ? "Admin Announcement" : n.category}
                      </span>
                      <span>
                        {locale === "ta" && n.title_ta ? n.title_ta : n.title_en}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#8A7D77]">
                      {formatISTDateTime(n.created_at, locale)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-xs text-[#5E524C]">
                    {locale === "ta" && n.body_ta ? n.body_ta : n.body_en}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* EARNINGS */}
      {activeTab === "earnings" && (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5">
          <h2 className="text-sm font-bold text-[#29221E] mb-3">
            {locale === "ta"
              ? "உங்கள் வருமானம் & கமிஷன் சுருக்கம்"
              : "Simple Earnings & Payout Summary (INR)"}
          </h2>
          {initialCommissions.length === 0 ? (
            <p className="text-xs text-[#5E524C]">
              {locale === "ta"
                ? "நிறைவடைந்த முன்பதிவுகளுக்குப் பிறகு வருமான விவரம் இங்கே தோன்றும்."
                : "Your confirmed booking payouts and fee breakdown will appear here."}
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {initialCommissions.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
                >
                  <span>
                    Gross {formatINR(c.gross_amount_inr)} ({c.commission_rate_pct}% fee)
                  </span>
                  <span className="font-bold text-[#8B1428]">
                    Your Payout: {formatINR(c.vendor_net_inr)} ({c.settlement_status})
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUPPORT */}
      {activeTab === "support" && (
        <form
          onSubmit={handleSupportSubmit}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 max-w-xl"
        >
          <h2 className="text-sm font-bold text-[#29221E]">
            {locale === "ta" ? "விற்பனையாளர் உதவி" : "Vendor Partner Support"}
          </h2>
          <input
            type="text"
            required
            minLength={4}
            value={supportSubject}
            onChange={(e) => setSupportSubject(e.target.value)}
            placeholder={locale === "ta" ? "தலைப்பு" : "Subject"}
            className="min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <textarea
            rows={3}
            required
            minLength={10}
            value={supportMsg}
            onChange={(e) => setSupportMsg(e.target.value)}
            placeholder={
              locale === "ta" ? "உங்கள் கேள்வியை எழுதுங்கள்..." : "How can we help?"
            }
            className="w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <button
            type="submit"
            disabled={!isAuthenticated}
            className="min-h-[44px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            {locale === "ta" ? "உதவி கோரிக்கை அனுப்பு" : "Send Support Request"}
          </button>
        </form>
      )}
    </div>
  );
}
