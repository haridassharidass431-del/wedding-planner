"use client";

import Link from "next/link";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="mt-8 border-t border-[#E8DBC5] py-4">
      <div className="flex flex-col items-center justify-between gap-3 text-xs text-[#5F5551] sm:flex-row">
        <Link href="/" className="font-bold text-[#7C1D26]">
          © {new Date().getFullYear()} {BRANDING.name}
        </Link>
        <nav className="flex flex-wrap justify-center gap-x-4 gap-y-2" aria-label="Footer navigation">
          <Link href="/explore" className="hover:text-[#7C1D26]">
            {t.nav.explore}
          </Link>
          <Link href="/reels" className="hover:text-[#7C1D26]">
            {t.nav.reels}
          </Link>
          <Link href="/customer/bookings" className="hover:text-[#7C1D26]">
            {t.nav.bookings}
          </Link>
          <Link href="/customer/support" className="hover:text-[#7C1D26]">
            {t.nav.support}
          </Link>
          <Link href="/vendor/register" className="hover:text-[#7C1D26]">
            {t.nav.partnerWithUs}
          </Link>
        </nav>
      </div>
    </footer>
  );
}
