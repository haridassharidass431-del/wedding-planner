"use client";

import Link from "next/link";
import { KeyRound, Lock, ShieldAlert, ShieldCheck, Store, UserCheck, Users } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function TrustSecuritySection() {
  const { locale, t } = useLanguage();

  const pillars = [
    { icon: Users, title: t.trust.guestTitle, desc: t.trust.guestDesc },
    { icon: KeyRound, title: t.trust.otpTitle, desc: t.trust.otpDesc },
    { icon: ShieldAlert, title: t.trust.vendorTitle, desc: t.trust.vendorDesc },
    { icon: Lock, title: t.trust.rbacTitle, desc: t.trust.rbacDesc },
  ];

  const portals = [
    {
      href: "/explore",
      icon: UserCheck,
      titleEn: "Customer Experience",
      titleTa: "வாடிக்கையாளர் தளம்",
      descEn: "Guest discovery, dual-OTP verified bookings, My Bookings & reviews.",
      descTa: "எளிதான தேடல், இரட்டை OTP முன்பதிவு, என் முன்பதிவுகள் & மதிப்பீடுகள்.",
    },
    {
      href: "/vendor",
      icon: Store,
      titleEn: "Vendor Workspace",
      titleTa: "விற்பனையாளர் தளம்",
      descEn: "Business onboarding, services, photos/reels & booking approvals.",
      descTa: "வணிக பதிவு, சேவைகள், புகைப்படம்/ரீல்ஸ் மற்றும் முன்பதிவு மேலாண்மை.",
    },
    {
      href: "/admin",
      icon: ShieldCheck,
      titleEn: "Admin & Staff Command",
      titleTa: "நிர்வாகம் & பணியாளர் தளம்",
      descEn: "Manual vendor approvals, staff permissions, audit logs & leaderboard.",
      descTa: "விற்பனையாளர் ஒப்புதல், பணியாளர் அனுமதிகள், செயல்பாடு & தரவரிசை.",
    },
  ];

  return (
    <section className="border-t border-[#E8DBC5] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-[#1B1615] sm:text-3xl">
            {t.sections.trustTitle}
          </h2>
          <p className="mt-2 text-sm text-[#5F5551]">{t.sections.trustSubtitle}</p>
        </div>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {pillars.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded-2xl border border-[#EFE5D5] bg-[#FCF9F2] p-5"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C1D26]/10 text-[#7C1D26]">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-sm font-bold text-[#1B1615]">{item.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#5F5551]">
                  {item.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-14">
          <div className="mb-6">
            <h3 className="font-display text-2xl font-bold text-[#1B1615]">
              {t.sections.portalsTitle}
            </h3>
            <p className="mt-1 text-sm text-[#5F5551]">{t.sections.portalsSubtitle}</p>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            {portals.map((portal) => {
              const Icon = portal.icon;
              return (
                <Link
                  key={portal.href}
                  href={portal.href}
                  className="group rounded-2xl border border-[#E8DBC5] bg-[#FCF9F2] p-6 transition hover:border-[#7C1D26] hover:bg-white hover:shadow-md"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#7C1D26] text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-[#7C1D26] group-hover:underline">
                      {locale === "ta" ? "திறக்க →" : "Open →"}
                    </span>
                  </div>
                  <h4 className="mt-4 text-base font-bold text-[#1B1615]">
                    {locale === "ta" ? portal.titleTa : portal.titleEn}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5F5551]">
                    {locale === "ta" ? portal.descTa : portal.descEn}
                  </p>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
