"use client";

import Image from "next/image";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { BRANDING } from "@/lib/constants/branding";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer() {
  const { locale, t } = useLanguage();

  return (
    <footer className="border-t border-[#E8DBC5] bg-[#241617] text-[#F5EFE6]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-[4.5rem] w-28 shrink-0 items-center justify-center rounded-lg bg-[#FCF9F2] px-2">
                <Image
                  src="/haventra-brand-logo.png"
                  alt={`${BRANDING.name} — ${locale === "ta" ? BRANDING.regionTa : BRANDING.regionEn}`}
                  width={1152}
                  height={768}
                  className="h-full w-full object-contain"
                />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold tracking-wider text-white">
                  {locale === "ta" ? BRANDING.regionTa : BRANDING.regionEn}
                </h2>
                <p className="text-xs text-[#E9C46A]">{t.footer.tagline}</p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-[#D8CCC2]">
              {locale === "ta"
                ? "தமிழ்நாடு முழுவதும் உள்ள சரிபார்க்கப்பட்ட திருமண மற்றும் சுப நிகழ்வு சேவைகளை பாதுகாப்பாக கண்டறிந்து முன்பதிவு செய்யும் இருமொழி தளம்."
                : "A bilingual Tamil + English event discovery and booking marketplace built for Tamil Nadu families and verified event professionals."}
            </p>
            <p className="mt-4 text-xs font-semibold text-[#E9C46A]">
              {BRANDING.poweredBy}
            </p>
            <p className="mt-1 text-xs text-[#B6A99E]">{t.footer.regionMeta}</p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E9C46A]">
              {t.footer.customerLinks}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#D8CCC2]">
              <li>
                <Link href="/explore" className="hover:text-white transition">
                  {t.nav.explore}
                </Link>
              </li>
              <li>
                <Link href="/reels" className="hover:text-white transition">
                  {t.nav.reels}
                </Link>
              </li>
              <li>
                <Link href="/bookings" className="hover:text-white transition">
                  {t.nav.bookings}
                </Link>
              </li>
              <li>
                <Link href="/profile" className="hover:text-white transition">
                  {t.nav.profile}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#E9C46A]">
              {t.footer.partnerLinks}
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#D8CCC2]">
              <li>
                <Link href="/vendor/register" className="hover:text-white transition">
                  {t.nav.partnerWithUs}
                </Link>
              </li>
              <li>
                <Link href="/vendor" className="hover:text-white transition">
                  {t.nav.vendorPortal}
                </Link>
              </li>
              <li>
                <Link href="/admin" className="hover:text-white transition">
                  {t.nav.adminPortal}
                </Link>
              </li>
              <li className="pt-2 flex items-center gap-1.5 text-xs text-[#B6A99E]">
                <ShieldCheck className="h-4 w-4 text-[#E9C46A]" />
                <span>RLS + Server-Side Validation</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#B6A99E]">
          <span>© {new Date().getFullYear()} {BRANDING.name}. All rights reserved.</span>
          <span>{BRANDING.poweredBy}</span>
        </div>
      </div>
    </footer>
  );
}
