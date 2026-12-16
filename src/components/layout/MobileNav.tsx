"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarCheck, Compass, Film, Home, LayoutDashboard } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";

export function MobileNav() {
  const pathname = usePathname();
  const { t } = useLanguage();

  const items = [
    { href: "/", label: t.nav.home, icon: Home },
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/customer/bookings", label: t.nav.bookings, icon: CalendarCheck },
    { href: "/customer", label: t.nav.customerPortal, icon: LayoutDashboard },
  ];

  return (
    <nav
      className="fixed bottom-0 inset-x-0 z-40 border-t border-[#E8DBC5] bg-[#FCF9F2]/95 backdrop-blur-md lg:hidden"
      aria-label="Mobile bottom navigation"
    >
      <div className="grid grid-cols-5">
        {items.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname === item.href ||
                (item.href !== "/customer" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center py-2 text-[10px] font-medium transition",
                active ? "text-[#7C1D26]" : "text-[#5F5551]"
              )}
            >
              <Icon className="h-5 w-5 mb-0.5" />
              <span className="truncate max-w-[68px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
