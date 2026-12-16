"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  CalendarCheck,
  Compass,
  Film,
  Heart,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  ShieldCheck,
  Store,
  X,
} from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { AccountSessionSummary } from "@/types/domain";
import { AccountModeSwitcher } from "./AccountModeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function MobileTopBar({ session }: { session: AccountSessionSummary }) {
  const { locale, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const navItems = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/customer/bookings", label: t.nav.bookings, icon: CalendarCheck },
    { href: "/customer", label: t.nav.customerPortal, icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DBC5] bg-[#FCF9F2]/95 backdrop-blur-md lg:ml-[252px] xl:ml-[264px]">
      <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6 lg:justify-end">
        <Link href="/" className="flex min-w-0 items-center gap-2 lg:hidden">
          <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#E5CFA2] bg-white">
            <Image
              src={BRANDING.logoPath}
              alt={BRANDING.name}
              fill
              sizes="32px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0">
            <span className="font-display block text-lg font-bold tracking-wider text-[#7C1D26] leading-none">
              {BRANDING.name}
            </span>
            <span className="block truncate text-[10px] text-[#5F5551]">
              {locale === "ta" ? BRANDING.launchCityTa : BRANDING.launchCityEn}
            </span>
          </div>
        </Link>

        <div className="flex items-center gap-1.5">
          <LanguageSwitcher />
          <Link
            href="/customer/notifications"
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E8DBC5] bg-white text-[#3F3735]"
            aria-label={t.nav.notifications}
          >
            <Bell className="h-4 w-4" />
          </Link>
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8DBC5] bg-white text-[#1B1615] hover:bg-[#F4ECE0]"
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="top-navigation-menu"
          >
            {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          id="top-navigation-menu"
          className="border-t border-[#E8DBC5] bg-white px-4 py-4 space-y-3 shadow-lg"
        >
          <nav
            className="grid grid-cols-2 gap-2 text-xs font-medium"
            aria-label="Main navigation"
          >
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setDrawerOpen(false)}
                  className="flex items-center gap-2 rounded-xl border border-[#E8DBC5] px-3 py-2 text-[#1B1615] hover:bg-[#FCF9F2]"
                >
                  <Icon className="h-4 w-4 text-[#7C1D26]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
          <AccountModeSwitcher
            session={session}
            onNavigate={() => setDrawerOpen(false)}
          />
          <div className="grid grid-cols-2 gap-2 text-xs font-medium">
            <Link
              href="/customer/favorites"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E8DBC5] px-3 py-2 text-[#1B1615]"
            >
              <Heart className="h-4 w-4 text-[#7C1D26]" />
              <span>{t.nav.favorites}</span>
            </Link>
            <Link
              href="/customer/support"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E8DBC5] px-3 py-2 text-[#1B1615]"
            >
              <LifeBuoy className="h-4 w-4 text-[#C8922A]" />
              <span>{t.nav.support}</span>
            </Link>
            <Link
              href="/vendor"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E8DBC5] px-3 py-2 text-[#1B1615]"
            >
              <Store className="h-4 w-4 text-[#7C1D26]" />
              <span>{t.nav.vendorPortal}</span>
            </Link>
            <Link
              href="/admin"
              onClick={() => setDrawerOpen(false)}
              className="flex items-center gap-2 rounded-xl border border-[#E8DBC5] px-3 py-2 text-[#1B1615]"
            >
              <ShieldCheck className="h-4 w-4 text-[#7C1D26]" />
              <span>{t.nav.adminPortal}</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
