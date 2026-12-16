"use client";

import Link from "next/link";
import { AlertCircle, CheckCircle2, Mail, Phone, UserCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { UserProfile } from "@/types/domain";

export function ProfileClient({
  profile,
  smsReady,
  supabaseReady,
}: {
  profile: UserProfile | null;
  smsReady: boolean;
  supabaseReady: boolean;
}) {
  const { locale } = useLanguage();

  if (!supabaseReady || !profile) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <UserCheck className="mx-auto h-10 w-10 text-[#7C1D26]" />
          <h1 className="font-display mt-3 text-2xl font-bold text-[#1B1615]">
            {locale === "ta"
              ? "பயனர் சுயவிவரம் & OTP சரிபார்ப்பு"
              : "Customer Profile & Dual Verification"}
          </h1>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-[#5F5551]">
            {locale === "ta"
              ? "உங்கள் Gmail மற்றும் மொபைல் சரிபார்ப்பு நிலையைக் காண உள்நுழையவும்."
              : "Sign in to manage your Tamil/English preference, Tamil Nadu district, and dual-factor verification status."}
          </p>
          <Link
            href="/login?redirectTo=/profile"
            className="mt-5 inline-flex items-center rounded-xl bg-[#7C1D26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#581219]"
          >
            {locale === "ta" ? "உள்நுழைக" : "Sign In"}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#1B1615]">
          {locale === "ta" ? "என் சுயவிவரம்" : "My HAVENTRA Profile"}
        </h1>
        <p className="mt-1 text-sm text-[#5F5551]">
          Role: <span className="font-semibold uppercase">{profile.role}</span>
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-[#1B1615]">
              <Mail className="h-4 w-4 text-[#7C1D26]" />
              <span>Gmail Verification</span>
            </div>
            {profile.email_verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-800">
                <AlertCircle className="h-3.5 w-3.5" /> Unverified
              </span>
            )}
          </div>
          <p className="mt-3 text-xs text-[#5F5551]">
            {profile.email ?? "No email linked"}
          </p>
        </div>

        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-sm text-[#1B1615]">
              <Phone className="h-4 w-4 text-[#C8922A]" />
              <span>Mobile OTP Verification</span>
            </div>
            {profile.mobile_verified ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" /> Verified
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-900">
                <AlertCircle className="h-3.5 w-3.5" />
                {smsReady ? "Pending Verification" : "Pending SMS Integration"}
              </span>
            )}
          </div>
          <p className="mt-3 text-xs text-[#5F5551]">
            {profile.mobile_number ??
              (smsReady
                ? "Verify your +91 mobile number before booking."
                : "SMS provider integration is pending; mobile OTP cannot be bypassed.")}
          </p>
        </div>
      </div>
    </div>
  );
}
