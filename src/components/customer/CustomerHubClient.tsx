"use client";

import Link from "next/link";
import {
  Bell,
  CalendarCheck,
  Compass,
  Heart,
  LifeBuoy,
  Settings,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { EVENT_OCCASIONS } from "@/lib/constants/categories";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";
import type { AccountSessionSummary, BookingRecord } from "@/types/domain";

export function CustomerHubClient({
  session,
  recentBookings,
  favoritesCount,
  unreadNotifications,
}: {
  session: AccountSessionSummary;
  recentBookings: BookingRecord[];
  favoritesCount: number;
  unreadNotifications: number;
}) {
  const { locale, t } = useLanguage();

  const shortcuts = [
    {
      href: "/customer/bookings",
      label: t.nav.bookings,
      value: `${recentBookings.length}`,
      icon: CalendarCheck,
    },
    {
      href: "/customer/favorites",
      label: t.nav.favorites,
      value: `${favoritesCount}`,
      icon: Heart,
    },
    {
      href: "/customer/notifications",
      label: t.nav.notifications,
      value: `${unreadNotifications}`,
      icon: Bell,
    },
    {
      href: "/customer/support",
      label: t.nav.support,
      value: locale === "ta" ? "திறக்க" : "Help",
      icon: LifeBuoy,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-[#E8DBC5] bg-white p-5 sm:p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E6C4] px-3 py-1 text-[11px] font-semibold text-[#6E490E]">
              <Sparkles className="h-3.5 w-3.5 text-[#7C1D26]" />
              <span>{t.modeSwitcher.activeModeBadgeCustomer}</span>
            </span>
            <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1B1615]">
              {t.customer.dashboardTitle}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-[#5F5551]">
              {t.customer.dashboardSubtitle}
            </p>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C1D26] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
          >
            <Compass className="h-4 w-4" />
            <span>{t.nav.explore}</span>
          </Link>
        </div>

        {!session.isAuthenticated && (
          <div className="mt-4 rounded-2xl border border-[#DFCDAE] bg-[#FCF9F2] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2 text-[#5F5551]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#7C1D26]" />
              <span>
                {locale === "ta"
                  ? "உங்கள் முன்பதிவுகள் மற்றும் பிடித்த விற்பனையாளர்களைப் பார்க்க உள்நுழையவும்."
                  : "Sign in to sync your saved vendors, bookings, and event notifications."}
              </span>
            </div>
            <Link
              href="/login?redirectTo=/customer"
              className="shrink-0 rounded-xl bg-[#7C1D26] px-3.5 py-2 font-semibold text-white text-center"
            >
              {t.nav.signIn}
            </Link>
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {shortcuts.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-2xl border border-[#EFE5D5] bg-[#FCF9F2] p-4 transition hover:border-[#7C1D26] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <Icon className="h-4 w-4 text-[#7C1D26]" />
                  <span className="text-lg font-bold text-[#1B1615]">
                    {item.value}
                  </span>
                </div>
                <p className="mt-2 text-xs font-semibold text-[#3F3735]">
                  {item.label}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Event Planning Occasions */}
      <section className="rounded-3xl border border-[#E8DBC5] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold text-[#1B1615]">
            {t.sections.occasionsTitle}
          </h2>
          <Link
            href="/customer/settings"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#5F5551] hover:text-[#7C1D26]"
          >
            <Settings className="h-3.5 w-3.5" />
            <span>{t.nav.settings}</span>
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {EVENT_OCCASIONS.map((occ) => (
            <Link
              key={occ.slug}
              href={`/explore?q=${encodeURIComponent(occ.nameEn)}`}
              className="rounded-2xl border border-[#EFE5D5] bg-[#FCF9F2] p-3.5 hover:border-[#C8922A] transition"
            >
              <span className="text-[10px] font-semibold uppercase text-[#C8922A]">
                {locale === "ta" ? occ.badgeTa : occ.badgeEn}
              </span>
              <p className="mt-1 text-sm font-bold text-[#1B1615]">
                {locale === "ta" ? occ.nameTa : occ.nameEn}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Recent Bookings Summary */}
      <section className="rounded-3xl border border-[#E8DBC5] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-display text-xl font-bold text-[#1B1615]">
            {t.customer.bookingsTitle}
          </h2>
          <Link
            href="/customer/bookings"
            className="text-xs font-semibold text-[#7C1D26] hover:underline"
          >
            {locale === "ta" ? "அனைத்தும் →" : "View all →"}
          </Link>
        </div>

        {recentBookings.length === 0 ? (
          <p className="text-xs text-[#5F5551]">{t.customer.noBookings}</p>
        ) : (
          <div className="space-y-3">
            {recentBookings.slice(0, 3).map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] p-3.5 text-xs"
              >
                <div>
                  <p className="font-bold text-[#1B1615]">
                    {b.booking_reference} • {b.event_type}
                  </p>
                  <p className="text-[#5F5551]">
                    {b.event_date} • {b.district}
                  </p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-[#F5E6C4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#6E490E]">
                    {b.status}
                  </span>
                  <p className="mt-1 font-bold text-[#7C1D26]">
                    {formatINR(b.total_amount_inr)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
