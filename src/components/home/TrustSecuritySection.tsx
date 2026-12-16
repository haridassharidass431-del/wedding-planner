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
      href: "/customer",
      icon: UserCheck,
      titleEn: "Customer Portal",
      titleTa: "வாடிக்கையாளர் தளம்",
      descEn: "Discovery, bookings, favorites, reviews, notifications & support.",
      descTa: "தேடல், முன்பதிவுகள், பிடித்தவை, மதிப்பீடுகள் மற்றும் உதவி.",
    },
    {
      href: "/vendor",
      icon: Store,
      titleEn: "Vendor Studio",
      titleTa: "விற்பனையாளர் தளம்",
      descEn: "Services, INR packages, availability calendar, bookings & earnings.",
      descTa: "சேவைகள், கட்டணத் திட்டங்கள், தேதிகள் மற்றும் வருமானம்.",
    },
    {
      href: "/admin",
      icon: ShieldCheck,
      titleEn: "Admin Console",
      titleTa: "நிர்வாக மையம்",
      descEn: "Approvals, categories, commissions, monitoring & audit logs.",
      descTa: "ஒப்புதல்கள், பிரிவுகள், கமிஷன் மற்றும் தணிக்கை பதிவுகள்.",
    },
  ];

  return (
    <section className="mt-8 rounded-3xl border border-[#E8DBC5] bg-white p-5 sm:p-7">
      <h2 className="font-display text-2xl font-bold text-[#1B1615]">
        {t.sections.trustTitle}
      </h2>
      <p className="mt-1 text-xs sm:text-sm text-[#5F5551]">{t.sections.trustSubtitle}</p>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {pillars.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-[#EFE5D5] bg-[#FCF9F2] p-4"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C1D26]/10 text-[#7C1D26]">
                  <Icon className="h-4 w-4" />
                </div>
                <h3 className="text-xs sm:text-sm font-bold text-[#1B1615]">
                  {item.title}
                </h3>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#5F5551]">
                {item.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="mt-6 pt-6 border-t border-[#F4ECE0]">
        <h3 className="font-display text-xl font-bold text-[#1B1615]">
          {t.sections.portalsTitle}
        </h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {portals.map((portal) => {
            const Icon = portal.icon;
            return (
              <Link
                key={portal.href}
                href={portal.href}
                className="group rounded-2xl border border-[#E8DBC5] bg-[#FCF9F2] p-4 transition hover:border-[#7C1D26] hover:bg-white"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#7C1D26] text-white">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-[11px] font-semibold text-[#7C1D26] group-hover:underline">
                    {locale === "ta" ? "திறக்க →" : "Open →"}
                  </span>
                </div>
                <h4 className="mt-3 text-sm font-bold text-[#1B1615]">
                  {locale === "ta" ? portal.titleTa : portal.titleEn}
                </h4>
                <p className="mt-1 text-[11px] leading-relaxed text-[#5F5551]">
                  {locale === "ta" ? portal.descTa : portal.descEn}
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
