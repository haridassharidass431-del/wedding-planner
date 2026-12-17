"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Calendar,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Compass,
  Film,
  FolderKanban,
  Heart,
  Home,
  ImagePlus,
  IndianRupee,
  LayoutDashboard,
  LifeBuoy,
  MessageSquare,
  Package,
  Percent,
  Settings,
  ShieldCheck,
  Star,
  Store,
  TrendingUp,
  User,
  Users,
} from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";
import type { AccountSessionSummary } from "@/types/domain";
import { AccountModeSwitcher } from "./AccountModeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function LeftSidebar({
  session,
  collapsed,
  onToggleCollapse,
}: {
  session: AccountSessionSummary;
  collapsed: boolean;
  onToggleCollapse: () => void;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") ?? "";
  const { locale, t } = useLanguage();

  const isVendorRoute = pathname.startsWith("/vendor");
  const isAdminRoute = pathname.startsWith("/admin");

  const customerNav = [
    { href: "/", label: t.nav.home, icon: Home, activeMatch: pathname === "/" },
    {
      href: "/explore",
      label: t.nav.explore,
      icon: Compass,
      activeMatch: pathname.startsWith("/explore") || pathname.startsWith("/vendors/"),
    },
    { href: "/reels", label: t.nav.reels, icon: Film, activeMatch: pathname.startsWith("/reels") },
    {
      href: "/customer/bookings",
      label: t.nav.bookings,
      icon: CalendarCheck,
      activeMatch: pathname.startsWith("/customer/bookings"),
    },
    {
      href: "/customer/favorites",
      label: t.nav.saved,
      icon: Heart,
      activeMatch: pathname.startsWith("/customer/favorites"),
    },
    {
      href: "/customer/reviews",
      label: t.nav.reviews,
      icon: Star,
      activeMatch: pathname.startsWith("/customer/reviews"),
    },
    {
      href: "/customer",
      label: t.nav.customerPortal,
      icon: LayoutDashboard,
      activeMatch: pathname === "/customer",
    },
    {
      href: "/customer/notifications",
      label: t.nav.notifications,
      icon: Bell,
      activeMatch: pathname.startsWith("/customer/notifications"),
    },
    {
      href: "/customer/support",
      label: t.nav.help,
      icon: LifeBuoy,
      activeMatch: pathname.startsWith("/customer/support"),
    },
    {
      href: "/customer/settings",
      label: t.nav.profile,
      icon: User,
      activeMatch: pathname.startsWith("/customer/settings"),
    },
  ];

  const vendorTab = currentTab || "overview";
  const vendorNav = [
    {
      href: "/vendor?tab=overview",
      label: t.nav.vendorDashboard,
      icon: Store,
      activeMatch: pathname === "/vendor" && vendorTab === "overview",
    },
    {
      href: "/vendor?tab=enquiries",
      label: t.nav.vendorEnquiries,
      icon: MessageSquare,
      activeMatch: pathname === "/vendor" && vendorTab === "enquiries",
    },
    {
      href: "/vendor?tab=bookings",
      label: t.nav.bookings,
      icon: CalendarCheck,
      activeMatch: pathname === "/vendor" && vendorTab === "bookings",
    },
    {
      href: "/vendor?tab=services",
      label: t.nav.vendorServices,
      icon: Package,
      activeMatch: pathname === "/vendor" && vendorTab === "services",
    },
    {
      href: "/vendor?tab=availability",
      label: t.vendorPortal.tabs.availability,
      icon: Calendar,
      activeMatch: pathname === "/vendor" && vendorTab === "availability",
    },
    {
      href: "/vendor?tab=profile",
      label: t.vendorPortal.tabs.profile,
      icon: ImagePlus,
      activeMatch: pathname === "/vendor" && vendorTab === "profile",
    },
    {
      href: "/vendor?tab=reviews",
      label: t.vendorPortal.tabs.reviews,
      icon: Star,
      activeMatch: pathname === "/vendor" && vendorTab === "reviews",
    },
    {
      href: "/vendor?tab=notifications",
      label: t.nav.notifications,
      icon: Bell,
      activeMatch: pathname === "/vendor" && vendorTab === "notifications",
    },
    {
      href: "/vendor?tab=earnings",
      label: t.vendorPortal.tabs.earnings,
      icon: IndianRupee,
      activeMatch: pathname === "/vendor" && vendorTab === "earnings",
    },
    {
      href: "/vendor/register",
      label: t.vendorPortal.registerCta,
      icon: LayoutDashboard,
      activeMatch: pathname === "/vendor/register",
    },
    {
      href: "/",
      label: t.nav.home,
      icon: Home,
      activeMatch: false,
    },
  ];

  const adminTab = currentTab || "analytics";
  const adminNav = [
    {
      href: "/admin?tab=analytics",
      label: t.adminPortal.tabs.analytics,
      icon: BarChart3,
      activeMatch: pathname === "/admin" && adminTab === "analytics",
    },
    {
      href: "/admin?tab=approvals",
      label: t.adminPortal.tabs.approvals,
      icon: Store,
      activeMatch: pathname === "/admin" && adminTab === "approvals",
    },
    {
      href: "/admin?tab=bookings",
      label: t.adminPortal.tabs.bookings,
      icon: CalendarCheck,
      activeMatch: pathname === "/admin" && adminTab === "bookings",
    },
    {
      href: "/admin?tab=customers",
      label: t.adminPortal.tabs.customers,
      icon: Users,
      activeMatch: pathname === "/admin" && adminTab === "customers",
    },
    {
      href: "/admin?tab=categories",
      label: t.adminPortal.tabs.categories,
      icon: FolderKanban,
      activeMatch: pathname === "/admin" && adminTab === "categories",
    },
    {
      href: "/admin?tab=photos",
      label: "Content & Reviews",
      icon: Award,
      activeMatch: pathname === "/admin" && adminTab === "photos",
    },
    {
      href: "/admin?tab=finance",
      label: "Finance",
      icon: Percent,
      activeMatch: pathname === "/admin" && adminTab === "finance",
    },
    {
      href: "/admin?tab=reports",
      label: "Reports",
      icon: TrendingUp,
      activeMatch: pathname === "/admin" && adminTab === "reports",
    },
    {
      href: "/admin?tab=audit",
      label: t.adminPortal.tabs.audit,
      icon: Activity,
      activeMatch: pathname === "/admin" && adminTab === "audit",
    },
    {
      href: "/admin?tab=settings",
      label: t.adminPortal.tabs.settings,
      icon: Settings,
      activeMatch: pathname === "/admin" && adminTab === "settings",
    },
    {
      href: "/admin/login",
      label: "Admin Sign In",
      icon: ShieldCheck,
      activeMatch: pathname === "/admin/login",
    },
  ];

  const items = isAdminRoute
    ? adminNav
    : isVendorRoute
    ? vendorNav
    : customerNav;

  return (
    <aside
      className={cn(
        "hidden lg:flex lg:fixed lg:inset-y-0 lg:left-0 lg:flex-col border-r border-[#C9A24A]/35 bg-white py-5 z-30 transition-all duration-200",
        collapsed ? "lg:w-[76px] px-2.5" : "lg:w-[252px] xl:w-[264px] px-4"
      )}
    >
      {/* Brand + Collapse Toggle */}
      <div className="flex items-center justify-between gap-2 px-1 mb-5">
        <Link href="/" className="flex items-center gap-2.5 min-w-0">
          <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-xl border border-[#C9A24A] bg-[#FFF8EC]">
            <Image
              src={BRANDING.logoPath}
              alt={BRANDING.name}
              fill
              sizes="40px"
              className="object-cover"
            />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-display block text-xl font-bold tracking-wider text-[#8B1428]">
                {BRANDING.name}
              </span>
              <span className="block truncate text-[10px] font-medium text-[#7A5B14]">
                {locale === "ta" ? BRANDING.launchCityTa : BRANDING.launchCityEn}
              </span>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={onToggleCollapse}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#C9A24A]/45 bg-[#FFF8EC] text-[#5E524C] hover:text-[#8B1428] transition"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      {/* Navigation Links */}
      <nav
        className="flex-1 space-y-1 overflow-y-auto pr-0.5"
        aria-label="Sidebar navigation"
      >
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center rounded-xl py-2.5 text-sm font-medium transition",
                collapsed ? "justify-center px-2" : "gap-3 px-3",
                item.activeMatch
                  ? "bg-[#8B1428] text-white shadow-xs ring-1 ring-[#C9A24A]/60"
                  : "text-[#29221E] hover:bg-[#FFF8EC] hover:text-[#8B1428]"
              )}
            >
              <Icon
                className={cn(
                  "h-4.5 w-4.5 shrink-0",
                  item.activeMatch ? "text-[#C9A24A]" : "text-[#8B1428]"
                )}
              />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Switchers */}
      {!collapsed && (
        <div className="mt-4 space-y-3 border-t border-[#EAD9BF] pt-4">
          <div className="flex items-center justify-between px-1">
            <span className="text-[11px] font-semibold text-[#5E524C]">
              {locale === "ta" ? "மொழி" : "Language"}
            </span>
            <LanguageSwitcher />
          </div>
          <AccountModeSwitcher session={session} />
        </div>
      )}
    </aside>
  );
}
