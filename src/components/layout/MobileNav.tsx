"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  BarChart3,
  CalendarCheck,
  Compass,
  Heart,
  Home,
  MessageSquare,
  Package,
  Percent,
  Store,
  TrendingUp,
  User,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";

export function MobileNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentTab = searchParams.get("tab") ?? "";
  const { t } = useLanguage();

  if (pathname === "/admin/login") {
    return null;
  }

  const isAdminApp = pathname.startsWith("/admin");
  const isVendorApp = pathname.startsWith("/vendor");

  const customerItems = [
    {
      href: "/",
      label: t.nav.home,
      icon: Home,
      active: pathname === "/",
    },
    {
      href: "/explore",
      label: t.nav.explore,
      icon: Compass,
      active: pathname.startsWith("/explore") || pathname.startsWith("/vendors/"),
    },
    {
      href: "/customer/bookings",
      label: t.nav.bookings,
      icon: CalendarCheck,
      active: pathname.startsWith("/customer/bookings"),
    },
    {
      href: "/customer/favorites",
      label: t.nav.saved,
      icon: Heart,
      active: pathname.startsWith("/customer/favorites"),
    },
    {
      href: "/customer/settings",
      label: t.nav.profile,
      icon: User,
      active:
        pathname.startsWith("/customer/settings") || pathname === "/customer",
    },
  ];

  const vendorTab = currentTab || "overview";
  const vendorItems = [
    {
      href: "/vendor?tab=overview",
      label: t.nav.vendorDashboard,
      icon: Store,
      active: pathname === "/vendor" && vendorTab === "overview",
    },
    {
      href: "/vendor?tab=enquiries",
      label: t.nav.vendorEnquiries,
      icon: MessageSquare,
      active: pathname === "/vendor" && vendorTab === "enquiries",
    },
    {
      href: "/vendor?tab=bookings",
      label: t.nav.bookings,
      icon: CalendarCheck,
      active: pathname === "/vendor" && vendorTab === "bookings",
    },
    {
      href: "/vendor?tab=services",
      label: t.nav.vendorServices,
      icon: Package,
      active: pathname === "/vendor" && vendorTab === "services",
    },
    {
      href: "/vendor?tab=profile",
      label: t.nav.profile,
      icon: User,
      active: pathname === "/vendor" && vendorTab === "profile",
    },
  ];

  const adminTab = currentTab || "analytics";
  const adminItems = [
    {
      href: "/admin?tab=analytics",
      label: "Overview",
      icon: BarChart3,
      active: pathname === "/admin" && adminTab === "analytics",
    },
    {
      href: "/admin?tab=approvals",
      label: "Vendors",
      icon: Store,
      active: pathname === "/admin" && adminTab === "approvals",
    },
    {
      href: "/admin?tab=bookings",
      label: "Bookings",
      icon: CalendarCheck,
      active: pathname === "/admin" && adminTab === "bookings",
    },
    {
      href: "/admin?tab=finance",
      label: "Finance",
      icon: Percent,
      active: pathname === "/admin" && adminTab === "finance",
    },
    {
      href: "/admin?tab=reports",
      label: "Reports",
      icon: TrendingUp,
      active: pathname === "/admin" && adminTab === "reports",
    },
  ];

  const items = isAdminApp
    ? adminItems
    : isVendorApp
    ? vendorItems
    : customerItems;

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#C9A24A]/40 bg-[#FFF8EC]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_20px_rgba(41,34,30,0.06)] lg:hidden"
      aria-label="Mobile bottom navigation"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "min-h-[56px] flex flex-col items-center justify-center py-1.5 text-[11px] font-semibold transition",
                item.active
                  ? "text-[#8B1428]"
                  : "text-[#5E524C] hover:text-[#29221E]"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5 mb-0.5",
                  item.active ? "text-[#8B1428]" : "text-[#5E524C]"
                )}
              />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
