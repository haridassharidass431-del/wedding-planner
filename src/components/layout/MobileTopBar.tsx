"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  CalendarCheck,
  Compass,
  Film,
  FolderKanban,
  Heart,
  Home,
  LayoutDashboard,
  LifeBuoy,
  Menu,
  MessageSquare,
  Package,
  Percent,
  Search,
  Settings,
  Star,
  Store,
  TrendingUp,
  User,
  Users,
  X,
} from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";
import type { AccountSessionSummary } from "@/types/domain";
import { AccountModeSwitcher } from "./AccountModeSwitcher";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function MobileTopBar({
  session,
  sidebarCollapsed,
}: {
  session: AccountSessionSummary;
  sidebarCollapsed: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [quickQuery, setQuickQuery] = useState("");

  const isVendorRoute = pathname.startsWith("/vendor");
  const isAdminRoute = pathname.startsWith("/admin");

  function handleQuickSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = quickQuery.trim();
    setSearchOpen(false);
    router.push(q ? `/explore?q=${encodeURIComponent(q)}` : "/explore");
  }

  const drawerLinks = isAdminRoute
    ? [
        { href: "/admin?tab=analytics", label: t.adminPortal.tabs.analytics, icon: BarChart3 },
        { href: "/admin?tab=approvals", label: t.adminPortal.tabs.approvals, icon: Store },
        { href: "/admin?tab=bookings", label: t.adminPortal.tabs.bookings, icon: CalendarCheck },
        { href: "/admin?tab=customers", label: t.adminPortal.tabs.customers, icon: Users },
        { href: "/admin?tab=categories", label: t.adminPortal.tabs.categories, icon: FolderKanban },
        { href: "/admin?tab=photos", label: "Content & Reviews", icon: Award },
        { href: "/admin?tab=finance", label: "Finance", icon: Percent },
        { href: "/admin?tab=reports", label: "Reports", icon: TrendingUp },
        { href: "/admin?tab=audit", label: t.adminPortal.tabs.audit, icon: Activity },
        { href: "/admin?tab=settings", label: t.adminPortal.tabs.settings, icon: Settings },
        { href: "/", label: t.nav.home, icon: Home },
      ]
    : isVendorRoute
    ? [
        { href: "/vendor?tab=overview", label: t.nav.vendorDashboard, icon: Store },
        { href: "/vendor?tab=enquiries", label: t.nav.vendorEnquiries, icon: MessageSquare },
        { href: "/vendor?tab=bookings", label: t.nav.bookings, icon: CalendarCheck },
        { href: "/vendor?tab=services", label: t.nav.vendorServices, icon: Package },
        { href: "/vendor?tab=reviews", label: t.nav.reviews, icon: Star },
        { href: "/vendor?tab=notifications", label: t.nav.notifications, icon: Bell },
        { href: "/vendor?tab=support", label: t.nav.help, icon: LifeBuoy },
        { href: "/vendor?tab=profile", label: t.nav.profile, icon: User },
        { href: "/", label: t.nav.home, icon: Home },
      ]
    : [
        { href: "/", label: t.nav.home, icon: Home },
        { href: "/explore", label: t.nav.explore, icon: Compass },
        { href: "/reels", label: t.nav.reels, icon: Film },
        { href: "/customer", label: t.nav.customerPortal, icon: LayoutDashboard },
        { href: "/customer/bookings", label: t.nav.bookings, icon: CalendarCheck },
        { href: "/customer/favorites", label: t.nav.saved, icon: Heart },
        { href: "/customer/reviews", label: t.nav.reviews, icon: Star },
        { href: "/customer/notifications", label: t.nav.notifications, icon: Bell },
        { href: "/customer/settings", label: t.nav.profile, icon: User },
        { href: "/customer/support", label: t.nav.help, icon: LifeBuoy },
      ];

  const notifHref = isAdminRoute
    ? "/admin?tab=approvals"
    : isVendorRoute
    ? "/vendor?tab=notifications"
    : "/customer/notifications";

  const profileHref = isAdminRoute
    ? "/admin?tab=settings"
    : isVendorRoute
    ? "/vendor?tab=profile"
    : "/customer/settings";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 border-b border-[#C9A24A]/35 bg-[#FFF8EC]/95 backdrop-blur-md transition-all duration-200",
          sidebarCollapsed ? "lg:ml-[76px]" : "lg:ml-[252px] xl:ml-[264px]"
        )}
      >
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 sm:px-6">
          {/* Mobile Brand */}
          <Link href="/" className="flex min-w-0 items-center gap-2 lg:hidden">
            <div className="relative h-8 w-8 shrink-0 overflow-hidden rounded-lg border border-[#C9A24A] bg-white">
              <Image
                src={BRANDING.logoPath}
                alt={BRANDING.name}
                fill
                sizes="32px"
                className="object-cover"
              />
            </div>
            <div className="min-w-0">
              <span className="font-display block text-lg font-bold tracking-wider text-[#8B1428] leading-none">
                {BRANDING.name}
              </span>
              <span className="block truncate text-[10px] font-medium text-[#7A5B14]">
                {locale === "ta" ? BRANDING.launchCityTa : BRANDING.launchCityEn}
              </span>
            </div>
          </Link>

          {/* Desktop Search Bar */}
          <form
            onSubmit={handleQuickSearch}
            className="hidden lg:flex items-center flex-1 max-w-md relative"
          >
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#8B1428]" />
            <input
              type="text"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full rounded-xl border border-[#C9A24A]/45 bg-white py-2 pl-9 pr-3 text-xs text-[#29221E] placeholder:text-[#5E524C] focus:border-[#8B1428] focus:outline-none"
            />
          </form>

          {/* Right Header Actions */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((prev) => !prev)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9A24A]/45 bg-white text-[#29221E] lg:hidden"
              aria-label="Search"
            >
              <Search className="h-4 w-4 text-[#8B1428]" />
            </button>

            <Link
              href={notifHref}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9A24A]/45 bg-white text-[#29221E] hover:border-[#8B1428] hover:text-[#8B1428]"
              aria-label={t.nav.notifications}
            >
              <Bell className="h-4 w-4" />
            </Link>

            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>

            <Link
              href={profileHref}
              className="hidden lg:flex h-10 items-center gap-1.5 rounded-lg border border-[#C9A24A]/45 bg-white px-3 text-xs font-semibold text-[#29221E] hover:border-[#8B1428]"
              aria-label={t.nav.profile}
            >
              <User className="h-4 w-4 text-[#8B1428]" />
              <span className="max-w-[100px] truncate">
                {session.isAuthenticated
                  ? session.fullName || session.email?.split("@")[0] || t.nav.profile
                  : t.nav.signIn}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#C9A24A]/45 bg-white text-[#29221E] hover:bg-[#FFF3D6] lg:hidden"
              aria-label="Open menu"
              aria-expanded={drawerOpen}
            >
              <Menu className="h-5 w-5 text-[#8B1428]" />
            </button>
          </div>
        </div>

        {/* Mobile Quick Search Bar */}
        {searchOpen && (
          <form
            onSubmit={handleQuickSearch}
            className="border-t border-[#C9A24A]/35 bg-white px-3.5 py-2.5 flex gap-2 lg:hidden"
          >
            <input
              type="text"
              autoFocus
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder={t.hero.searchPlaceholder}
              className="min-h-[44px] flex-1 rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm text-[#29221E]"
            />
            <button
              type="submit"
              className="min-h-[44px] rounded-xl bg-[#8B1428] px-4 text-xs font-semibold text-white"
            >
              {t.hero.searchCta}
            </button>
          </form>
        )}
      </header>

      {/* Mobile Slide-Out Vertical Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#29221E]/55 backdrop-blur-xs"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col bg-[#FFF8EC] text-[#29221E] shadow-2xl"
            aria-label="Mobile navigation drawer"
          >
            <div className="flex items-center justify-between border-b border-[#C9A24A]/35 bg-white px-4 py-3.5">
              <div className="flex items-center gap-2">
                <div className="relative h-8 w-8 overflow-hidden rounded-lg border border-[#C9A24A] bg-white">
                  <Image
                    src={BRANDING.logoPath}
                    alt={BRANDING.name}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                </div>
                <span className="font-display text-lg font-bold tracking-wider text-[#8B1428]">
                  {BRANDING.name}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C9A24A]/45 text-[#29221E]"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
              <nav className="flex flex-col space-y-1">
                {drawerLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-[#29221E] hover:bg-white hover:text-[#8B1428]"
                    >
                      <Icon className="h-4.5 w-4.5 text-[#8B1428]" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="flex items-center justify-between border-t border-[#EAD9BF] pt-3">
                <span className="text-xs font-semibold text-[#5E524C]">
                  {locale === "ta" ? "மொழி" : "Language"}
                </span>
                <LanguageSwitcher />
              </div>

              <AccountModeSwitcher
                session={session}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
