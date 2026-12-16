"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  CalendarCheck,
  Compass,
  Film,
  Heart,
  Home,
  LayoutDashboard,
  LifeBuoy,
  ShieldCheck,
  Store,
} from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";
import type { AccountSessionSummary } from "@/types/domain";
import { AccountModeSwitcher } from "./AccountModeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function LeftSidebar({ session }: { session: AccountSessionSummary }) {
  const pathname = usePathname();
  const { locale, t } = useLanguage();

  const isVendorRoute = pathname.startsWith("/vendor");
  const isAdminRoute = pathname.startsWith("/admin");

  const customerNav = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/customer", label: t.nav.customerPortal, icon: LayoutDashboard },
    { href: "/customer/bookings", label: t.nav.bookings, icon: CalendarCheck },
    { href: "/customer/favorites", label: t.nav.favorites, icon: Heart },
    { href: "/customer/notifications", label: t.nav.notifications, icon: Bell },
    { href: "/customer/support", label: t.nav.support, icon: LifeBuoy },
  ];

  const vendorNav = [
    { href: "/vendor", label: t.nav.vendorPortal, icon: Store },
    { href: "/vendor/register", label: t.vendorPortal.registerCta, icon: LayoutDashboard },
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
  ];

  const adminNav = [
    { href: "/admin", label: t.nav.adminPortal, icon: ShieldCheck },
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
  ];

  const items = isAdminRoute
    ? adminNav
    : isVendorRoute
    ? vendorNav
    : customerNav;

  return (
    <aside className="hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:w-[252px] xl:w-[264px] lg:flex-col border-r border-[#E8DBC5] bg-white px-4 py-5 z-30">
      {/* Brand */}
      <Link href="/" className="flex items-center gap-2.5 px-1.5 mb-5">
        <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#E5CFA2] bg-[#FCF9F2]">
          <Image
            src={BRANDING.logoPath}
            alt={BRANDING.name}
            fill
            sizes="40px"
            className="object-cover"
          />
        </div>
        <div className="min-w-0">
          <span className="font-display block text-xl font-bold tracking-wider text-[#7C1D26]">
            {BRANDING.name}
          </span>
          <span className="block truncate text-[10px] font-medium text-[#5F5551]">
            {locale === "ta" ? BRANDING.launchCityTa : BRANDING.launchCityEn}
          </span>
        </div>
      </Link>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1" aria-label="Sidebar navigation">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                (item.href !== "/customer" &&
                  item.href !== "/vendor" &&
                  pathname.startsWith(`${item.href}/`));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-[#7C1D26] text-white shadow-xs"
                  : "text-[#2E2725] hover:bg-[#FCF9F2] hover:text-[#7C1D26]"
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Switchers */}
      <div className="mt-4 space-y-3 border-t border-[#F4ECE0] pt-4">
        <div className="flex items-center justify-between px-1">
          <span className="text-[11px] font-semibold text-[#8A7D77]">
            {locale === "ta" ? "மொழி" : "Language"}
          </span>
          <LanguageSwitcher />
        </div>
        <AccountModeSwitcher session={session} />
      </div>
    </aside>
  );
}
