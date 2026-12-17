"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  CalendarCheck,
  Compass,
  Film,
  Menu,
  ShieldCheck,
  Store,
  UserCheck,
  X,
} from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { cn } from "@/lib/utils/cn";
import { LanguageSwitcher } from "./LanguageSwitcher";

export function Navbar() {
  const pathname = usePathname();
  const { locale, t } = useLanguage();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/explore", label: t.nav.explore, icon: Compass },
    { href: "/reels", label: t.nav.reels, icon: Film },
    { href: "/bookings", label: t.nav.bookings, icon: CalendarCheck },
    { href: "/vendor", label: t.nav.vendorPortal, icon: Store },
    { href: "/admin", label: t.nav.adminPortal, icon: ShieldCheck },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DBC5] bg-[#FCF9F2]/95 backdrop-blur-md">
      {/* Top regional trust strip */}
      <div className="bg-[#2A0759] text-[#F7E8C8] text-[11px] py-1 px-4">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2">
          <span className="truncate font-medium">
            {locale === "ta" ? BRANDING.regionTa : BRANDING.regionEn} • INR (₹) • IST (Asia/Kolkata)
          </span>
          <span className="hidden sm:inline font-medium text-[#FFC72C]">
            {locale === "ta" ? BRANDING.taglineTa : BRANDING.taglineEn}
          </span>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-1 sm:px-6">
        <Link href="/" className="group flex shrink-0 items-center">
          <Image
            src="/haventra-brand-logo.png"
            alt={`${BRANDING.name} — ${locale === "ta" ? BRANDING.regionTa : BRANDING.regionEn}`}
            width={1152}
            height={768}
            className="h-[4.5rem] w-[6.75rem] object-contain sm:h-[5.25rem] sm:w-32"
          />
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary navigation">
          {navLinks.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "rounded-lg px-3 py-2 text-sm font-medium transition",
                  active
                    ? "bg-[#7C1D26]/10 text-[#7C1D26]"
                    : "text-[#3F3735] hover:bg-[#F4ECE0] hover:text-[#7C1D26]"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2.5">
          <LanguageSwitcher />
          <Link
            href="/vendor/register"
            className="hidden xl:inline-flex items-center rounded-lg border border-[#C8922A] px-3 py-2 text-xs font-semibold text-[#6E490E] hover:bg-[#F5E6C4]/60 transition"
          >
            {t.nav.partnerWithUs}
          </Link>
          <Link
            href="/login"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#7C1D26] px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-[#581219] transition"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{t.nav.signIn}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex lg:hidden items-center justify-center rounded-lg border border-[#DFCDAE] bg-white p-2 text-[#1B1615]"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#E8DBC5] bg-[#FCF9F2] px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-1.5">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium text-[#1B1615] hover:bg-[#F4ECE0]"
                >
                  <Icon className="h-4 w-4 text-[#7C1D26]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <div className="mt-2 grid grid-cols-2 gap-2 pt-2 border-t border-[#E8DBC5]">
              <Link
                href="/vendor/register"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-lg border border-[#C8922A] px-3 py-2 text-xs font-semibold text-[#6E490E]"
              >
                {t.nav.partnerWithUs}
              </Link>
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex items-center justify-center rounded-lg bg-[#7C1D26] px-3 py-2 text-xs font-semibold text-white"
              >
                {t.nav.signIn}
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
