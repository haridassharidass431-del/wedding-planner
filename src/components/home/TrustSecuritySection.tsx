"use client";

import Link from "next/link";
import { CalendarCheck, CheckCircle2, MapPin, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function TrustSecuritySection() {
  const { locale } = useLanguage();

  const steps =
    locale === "ta"
      ? [
          {
            num: "1",
            icon: MapPin,
            title: "ஊர் & நிகழ்வைத் தேர்ந்தெடுக்கவும்",
            desc: "திருவாரூர் அல்லது உங்கள் மாவட்டத்தைத் தேர்வு செய்து மண்டபம், சமையல், புகைப்படம் பார்க்கவும்.",
          },
          {
            num: "2",
            icon: CheckCircle2,
            title: "விலை & புகைப்படங்களை ஒப்பிடவும்",
            desc: "தெளிவான INR கட்டணங்கள், உண்மையான புகைப்படங்கள் மற்றும் மதிப்பீடுகளைப் பாருங்கள்.",
          },
          {
            num: "3",
            icon: CalendarCheck,
            title: "எளிதாக முன்பதிவு செய்யவும்",
            desc: "3 எளிய படிகளில் தேதி மற்றும் விவரங்களை அனுப்பி விற்பனையாளர் ஒப்புதலைப் பெறுங்கள்.",
          },
        ]
      : [
          {
            num: "1",
            icon: MapPin,
            title: "Pick Your City & Event",
            desc: "Start in Thiruvarur or any Tamil Nadu district to browse halls, catering, photo, and decor.",
          },
          {
            num: "2",
            icon: CheckCircle2,
            title: "Compare Real Availability",
            desc: "See approved photos, verified badges, and transparent INR packages published by real businesses.",
          },
          {
            num: "3",
            icon: CalendarCheck,
            title: "Book in 3 Simple Steps",
            desc: "Select a service, choose your event date and location, and track your booking status live.",
          },
        ];

  return (
    <section className="mt-8 space-y-5">
      <div className="rounded-3xl border border-[#C9A24A]/35 bg-white p-5 shadow-xs sm:p-7">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#8B1428]">
          <ShieldCheck className="h-4 w-4 text-[#C9A24A]" />
          <span>{locale === "ta" ? "நம்பகமான முன்பதிவு" : "Trusted Discovery"}</span>
        </div>
        <h2 className="font-display mt-1 text-2xl font-bold text-[#29221E]">
          {locale === "ta"
            ? "HAVENTRA-வில் முன்பதிவு செய்வது எப்படி?"
            : "How HAVENTRA Works"}
        </h2>
        <p className="mt-1 text-xs text-[#5E524C] sm:text-sm">
          {locale === "ta"
            ? "எளிமையான 3 படிகளில் உங்கள் குடும்ப விழாவிற்கான சேவைகளைப் பதிவு செய்யுங்கள்."
            : "Simple, transparent steps for families across Tamil Nadu — large buttons and zero guesswork."}
        </p>

        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {steps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#8B1428] text-xs font-bold text-white">
                    {step.num}
                  </span>
                  <Icon className="h-4 w-4 text-[#C9A24A]" />
                </div>
                <h3 className="mt-3 text-sm font-bold text-[#29221E]">
                  {step.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#5E524C]">
                  {step.desc}
                </p>
              </div>
            );
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9A24A]/45 bg-[#FFF8EC]/70 p-4">
          <p className="text-xs font-medium text-[#29221E]">
            {locale === "ta"
              ? "முன்பதிவு உதவியோ கேள்விகளோ உள்ளதா? எங்கள் வாடிக்கையாளர் உதவி மையத்தைத் தொடர்பு கொள்ளுங்கள்."
              : "Need help planning your event or tracking a booking?"}
          </p>
          <Link
            href="/customer/support"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#6E0F1F]"
          >
            {locale === "ta" ? "வாடிக்கையாளர் உதவி" : "Customer Support"}
          </Link>
        </div>
      </div>
    </section>
  );
}
