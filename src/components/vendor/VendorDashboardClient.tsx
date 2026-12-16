"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CalendarCheck,
  CheckCircle2,
  Clock,
  Film,
  ImagePlus,
  Package,
  Star,
  Store,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";

type VendorTab = "overview" | "services" | "media" | "bookings" | "reviews";

export function VendorDashboardClient({
  supabaseReady,
  isAuthenticated,
  vendorStatus,
}: {
  supabaseReady: boolean;
  isAuthenticated: boolean;
  vendorStatus: "none" | "pending" | "approved" | "rejected" | "suspended";
}) {
  const { locale } = useLanguage();
  const [activeTab, setActiveTab] = useState<VendorTab>("overview");

  const tabs: { id: VendorTab; labelEn: string; labelTa: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", labelEn: "Dashboard", labelTa: "முகப்பு", icon: Store },
    { id: "services", labelEn: "Services (INR)", labelTa: "சேவைகள்", icon: Package },
    { id: "media", labelEn: "Photos & Reels", labelTa: "புகைப்படம் & ரீல்ஸ்", icon: Film },
    { id: "bookings", labelEn: "Booking Requests", labelTa: "முன்பதிவுகள்", icon: CalendarCheck },
    { id: "reviews", labelEn: "Reviews", labelTa: "மதிப்பீடுகள்", icon: Star },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E6C4] px-3 py-1 text-xs font-semibold text-[#6E490E]">
            <Store className="h-3.5 w-3.5 text-[#7C1D26]" />
            <span>HAVENTRA Vendor Workspace</span>
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#1B1615]">
            {locale === "ta"
              ? "விற்பனையாளர் கட்டுப்பாட்டுப் பலகை"
              : "Vendor Management Portal"}
          </h1>
        </div>
        <Link
          href="/vendor/register"
          className="inline-flex w-fit items-center rounded-xl bg-[#7C1D26] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
        >
          {locale === "ta"
            ? "புதிய விற்பனையாளர் விண்ணப்பம்"
            : "Vendor Onboarding Form"}
        </Link>
      </div>

      {/* Approval Gate Notice */}
      <div className="mb-6 rounded-2xl border border-[#DFCDAE] bg-[#FFF8EB] p-4 text-xs text-[#6E490E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Clock className="h-4 w-4 shrink-0 mt-0.5 text-[#7C1D26]" />
          <div>
            <p className="font-bold">
              {!supabaseReady || !isAuthenticated
                ? "Phase 1 Vendor Portal Preview (Approval-Gated Workflow)"
                : `Account Listing Status: ${vendorStatus.toUpperCase()}`}
            </p>
            <p className="mt-0.5">
              {locale === "ta"
                ? "விற்பனையாளர்கள் Gmail & மொபைல் சரிபார்த்து HAVENTRA நிர்வாக ஒப்புதல் பெற்ற பிறகே பொதுப் பட்டியலில் தோன்றுவார்கள்."
                : "Vendors must verify Gmail and mobile numbers and receive manual HAVENTRA Admin approval before appearing publicly."}
            </p>
          </div>
        </div>
        {!isAuthenticated && (
          <Link
            href="/login?redirectTo=/vendor"
            className="shrink-0 rounded-lg bg-[#7C1D26] px-3 py-1.5 font-semibold text-white"
          >
            Sign In
          </Link>
        )}
      </div>

      {/* Tab Bar */}
      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E8DBC5] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#7C1D26] text-white"
                  : "bg-white border border-[#E8DBC5] text-[#3F3735] hover:border-[#C8922A]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{locale === "ta" ? tab.labelTa : tab.labelEn}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "overview" && (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Booking Requests", value: "0", hint: "Accept / Reject / Cancel" },
            { label: "Active Services", value: "0", hint: "INR-priced packages" },
            { label: "Photos & Reels", value: "0", hint: "Supabase Storage buckets" },
            { label: "Avg Rating", value: "—", hint: "Completed booking reviews" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8DBC5] bg-white p-5"
            >
              <p className="text-xs font-medium text-[#5F5551]">{stat.label}</p>
              <p className="mt-2 text-2xl font-bold text-[#7C1D26]">{stat.value}</p>
              <p className="mt-1 text-[11px] text-[#8A7D77]">{stat.hint}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "services" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#1B1615]">
                Service Packages & INR Pricing
              </h2>
              <p className="text-xs text-[#5F5551]">
                Define bilingual (Tamil + English) packages for your approved listing.
              </p>
            </div>
            <span className="rounded-lg bg-[#F4ECE0] px-3 py-1.5 text-xs font-semibold text-[#6E490E]">
              {formatINR(25000)} example tier
            </span>
          </div>
          <p className="mt-4 text-xs text-[#5F5551]">
            Service creation writes to <code>public.services</code> protected by owner-only RLS policies.
          </p>
        </div>
      )}

      {activeTab === "media" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <div className="flex items-center gap-2 text-base font-bold text-[#1B1615]">
            <ImagePlus className="h-5 w-5 text-[#7C1D26]" />
            <span>Supabase Storage Media & Reels</span>
          </div>
          <p className="mt-2 text-xs text-[#5F5551]">
            Photos upload to <code>vendor-media/&lt;auth_uid&gt;/</code> and vertical event reels upload to <code>vendor-reels/&lt;auth_uid&gt;/</code>.
          </p>
        </div>
      )}

      {activeTab === "bookings" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Incoming Booking Requests
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Only dual-OTP verified customers can submit booking requests. Vendors can Accept, Reject, or Cancel via <code>PATCH /api/bookings/[id]</code>.
          </p>
          <div className="mt-4 flex flex-wrap gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700">
              <CheckCircle2 className="h-3.5 w-3.5" /> Accept Booking
            </span>
            <span className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 font-semibold text-rose-700">
              <XCircle className="h-3.5 w-3.5" /> Reject / Cancel
            </span>
          </div>
        </div>
      )}

      {activeTab === "reviews" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Verified Customer Reviews
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Respond to customer ratings submitted after completed events.
          </p>
        </div>
      )}
    </div>
  );
}
