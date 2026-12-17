"use client";

import Link from "next/link";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-8 border-t border-[#C9A24A]/35 py-4">
      <div className="flex flex-col items-center justify-between gap-3 text-xs text-[#5E524C] sm:flex-row">
        <Link href="/" className="font-bold text-[#8B1428]">
          © {new Date().getFullYear()} {BRANDING.name}
        </Link>
        <nav
          className="flex flex-wrap justify-center gap-x-4 gap-y-2"
          aria-label="Footer navigation"
        >
          <Link href="/explore" className="hover:text-[#8B1428]">
            {t.nav.explore}
          </Link>
          <Link href="/customer/bookings" className="hover:text-[#8B1428]">
            {t.nav.bookings}
          </Link>
          <Link href="/customer/reviews" className="hover:text-[#8B1428]">
            {t.nav.reviews}
          </Link>
          <Link href="/customer/support" className="hover:text-[#8B1428]">
            {t.nav.support}
          </Link>
          <Link href="/vendor/register" className="hover:text-[#8B1428]">
            {t.nav.partnerWithUs}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
