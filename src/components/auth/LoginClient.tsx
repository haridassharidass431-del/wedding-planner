"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function LoginClient({
  supabaseReady,
  smsReady,
  smsProvider,
  redirectTo,
}: {
  supabaseReady: boolean;
  smsReady: boolean;
  smsProvider: string;
  redirectTo: string;
}) {
  const { locale, t } = useLanguage();
  const [gmail, setGmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [emailStatus, setEmailStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({ type: "idle" });
  const [mobileStatus, setMobileStatus] = useState<{
    type: "idle" | "loading" | "pending" | "error";
    message?: string;
  }>({ type: "idle" });

  async function handleSendGmailOtp(e: React.FormEvent) {
    e.preventDefault();
    setEmailStatus({ type: "loading" });

    try {
      const res = await fetch("/api/auth/email-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: gmail, redirectTo }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEmailStatus({
          type: "error",
          message: data.error ?? "Failed to initiate Gmail OTP.",
        });
        return;
      }
      setEmailStatus({
        type: "success",
        message: data.message,
      });
    } catch {
      setEmailStatus({
        type: "error",
        message: "Network error while requesting Gmail OTP.",
      });
    }
  }

  async function handleRequestMobileOtp(e: React.FormEvent) {
    e.preventDefault();
    setMobileStatus({ type: "loading" });

    try {
      const res = await fetch("/api/auth/mobile-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mobileNumber: mobile }),
      });
      const data = await res.json();
      if (data.status === "pending_integration") {
        setMobileStatus({
          type: "pending",
          message: data.error,
        });
        return;
      }
      if (!res.ok) {
        setMobileStatus({
          type: "error",
          message: data.error ?? "Mobile OTP request failed.",
        });
      }
    } catch {
      setMobileStatus({
        type: "error",
        message: "Network error while checking Mobile OTP gateway.",
      });
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="mb-8 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#F5E6C4] px-3 py-1 text-xs font-semibold text-[#6E490E]">
          <ShieldCheck className="h-4 w-4 text-[#7C1D26]" />
          <span>
            {locale === "ta"
              ? "பாதுகாப்பான இரட்டை OTP சரிபார்ப்பு"
              : "Dual-Factor Verification Gate"}
          </span>
        </div>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#1B1615] sm:text-4xl">
          {t.auth.title}
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-[#5F5551]">
          {t.auth.subtitle}
        </p>
      </div>

      {!supabaseReady && (
        <div className="mb-6 rounded-2xl border border-[#E5CFA2] bg-[#FFF8EB] p-4 text-xs text-[#6E490E]">
          <p className="font-bold">
            {locale === "ta"
              ? "Supabase இணைப்பு இன்னும் அமைக்கப்படவில்லை"
              : "Supabase Environment Pending Configuration"}
          </p>
          <p className="mt-1">
            {locale === "ta"
              ? ".env.local கோப்பில் NEXT_PUBLIC_SUPABASE_URL மற்றும் NEXT_PUBLIC_SUPABASE_ANON_KEY மதிப்புகளை சேர்க்கவும்."
              : "Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local (see docs/SUPABASE_SETUP.md) to enable live Gmail OTP sign-in."}
          </p>
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        {/* Step 1: Gmail OTP */}
        <section className="rounded-2xl border border-[#E8DBC5] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#7C1D26]/10 text-[#7C1D26]">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1B1615]">
                  1. {t.auth.gmailLabel}
                </h2>
                <p className="text-[11px] text-[#5F5551]">Supabase Auth OTP</p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                supabaseReady
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-50 text-amber-800"
              }`}
            >
              {supabaseReady ? "Ready" : "Env Required"}
            </span>
          </div>

          <form onSubmit={handleSendGmailOtp} className="mt-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3F3735]">
                {t.auth.gmailLabel}
              </label>
              <input
                type="email"
                required
                value={gmail}
                onChange={(e) => setGmail(e.target.value)}
                placeholder={t.auth.gmailPlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3.5 py-2.5 text-sm text-[#1B1615] focus:border-[#7C1D26] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={emailStatus.type === "loading"}
              className="w-full rounded-xl bg-[#7C1D26] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#581219] disabled:opacity-60 transition"
            >
              {emailStatus.type === "loading"
                ? locale === "ta"
                  ? "அனுப்புகிறது..."
                  : "Sending..."
                : t.auth.sendGmailOtp}
            </button>
          </form>

          {emailStatus.message && (
            <div
              className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-xs ${
                emailStatus.type === "success"
                  ? "bg-emerald-50 text-emerald-800"
                  : "bg-rose-50 text-rose-800"
              }`}
            >
              {emailStatus.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              )}
              <span>{emailStatus.message}</span>
            </div>
          )}
        </section>

        {/* Step 2: Mobile OTP */}
        <section className="rounded-2xl border border-[#E8DBC5] bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#C8922A]/15 text-[#6E490E]">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#1B1615]">
                  2. {t.auth.mobileLabel}
                </h2>
                <p className="text-[11px] text-[#5F5551]">
                  {smsReady ? `Provider: ${smsProvider}` : "SMS Gateway"}
                </p>
              </div>
            </div>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                smsReady
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-amber-100 text-amber-900"
              }`}
            >
              {smsReady ? "Configured" : "Pending Integration"}
            </span>
          </div>

          {!smsReady && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <p className="font-bold">{t.auth.pendingSmsTitle}</p>
              <p className="mt-1 leading-relaxed">{t.auth.pendingSmsDesc}</p>
            </div>
          )}

          <form onSubmit={handleRequestMobileOtp} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3F3735]">
                {t.auth.mobileLabel}
              </label>
              <input
                type="tel"
                required
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder={t.auth.mobilePlaceholder}
                className="mt-1.5 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3.5 py-2.5 text-sm text-[#1B1615] focus:border-[#7C1D26] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={mobileStatus.type === "loading"}
              className="w-full rounded-xl border border-[#7C1D26] bg-white px-4 py-2.5 text-sm font-semibold text-[#7C1D26] hover:bg-[#7C1D26]/5 disabled:opacity-60 transition"
            >
              {t.auth.sendMobileOtp}
            </button>
          </form>

          {mobileStatus.message && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{mobileStatus.message}</span>
            </div>
          )}
        </section>
      </div>

      <p className="mt-6 text-center text-xs text-[#5F5551]">
        {t.auth.bookingGateNotice}
      </p>
    </div>
  );
}
