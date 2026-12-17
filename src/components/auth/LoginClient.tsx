"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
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
  const router = useRouter();
  const { locale, t } = useLanguage();
  const [authTab, setAuthTab] = useState<"password" | "otp">("password");
  const [mode, setMode] = useState<"signin" | "signup">("signin");

  // Email + Password state
  const [fullName, setFullName] = useState("");
  const [district, setDistrict] = useState("thiruvarur");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<{
    type: "idle" | "loading" | "success" | "error";
    message?: string;
  }>({ type: "idle" });

  // OTP state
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

  async function handlePasswordAuth(e: React.FormEvent) {
    e.preventDefault();
    setPwStatus({ type: "loading" });

    try {
      const res = await fetch("/api/auth/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: mode,
          email,
          password,
          fullName: mode === "signup" ? fullName : undefined,
          district: mode === "signup" ? district : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPwStatus({
          type: "error",
          message: data.error ?? "Authentication failed.",
        });
        return;
      }

      setPwStatus({ type: "success", message: data.message });
      if (!data.requiresEmailConfirmation) {
        router.push(redirectTo || "/customer");
        router.refresh();
      }
    } catch {
      setPwStatus({
        type: "error",
        message: "Network error during authentication.",
      });
    }
  }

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
      setEmailStatus({ type: "success", message: data.message });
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
        setMobileStatus({ type: "pending", message: data.error });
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
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="rounded-3xl border border-[#C9A24A]/35 bg-white p-6 shadow-xs">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#FFF1C2] px-3 py-1 text-xs font-semibold text-[#755200]">
          <ShieldCheck className="h-4 w-4 text-[#8B1428]" />
          <span>HAVENTRA Unified Identity</span>
        </div>
        <h1 className="font-display mt-3 text-2xl sm:text-3xl font-bold text-[#29221E]">
          {t.auth.title}
        </h1>
        <p className="mt-1.5 text-xs sm:text-sm text-[#5E524C]">{t.auth.subtitle}</p>

        {!supabaseReady && (
          <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <strong>Supabase Setup Required:</strong> Configure{" "}
            <code>NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
            <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> in <code>.env.local</code>{" "}
            to enable live authentication.
          </div>
        )}

        {/* Auth Method Switcher */}
        <div className="mt-5 flex gap-2 border-b border-[#C9A24A]/35 pb-3">
          <button
            type="button"
            onClick={() => setAuthTab("password")}
            className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              authTab === "password"
                ? "bg-[#8B1428] text-white"
                : "bg-[#FFF8EC] text-[#29221E] border border-[#C9A24A]/35"
            }`}
          >
            <Lock className="h-3.5 w-3.5" />
            <span>{t.auth.passwordTab}</span>
          </button>
          <button
            type="button"
            onClick={() => setAuthTab("otp")}
            className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition ${
              authTab === "otp"
                ? "bg-[#8B1428] text-white"
                : "bg-[#FFF8EC] text-[#29221E] border border-[#C9A24A]/35"
            }`}
          >
            <KeyRound className="h-3.5 w-3.5" />
            <span>{t.auth.otpTab}</span>
          </button>
        </div>

        {authTab === "password" ? (
          <div className="mt-5">
            <div className="mb-4 flex gap-3 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode("signin")}
                className={
                  mode === "signin"
                    ? "text-[#8B1428] underline underline-offset-4"
                    : "text-[#5E524C]"
                }
              >
                {t.auth.signInBtn}
              </button>
              <button
                type="button"
                onClick={() => setMode("signup")}
                className={
                  mode === "signup"
                    ? "text-[#8B1428] underline underline-offset-4"
                    : "text-[#5E524C]"
                }
              >
                {t.auth.signUpBtn}
              </button>
            </div>

            <form onSubmit={handlePasswordAuth} className="space-y-4">
              {mode === "signup" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#29221E]">
                      {t.auth.fullNameLabel}
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#29221E]">
                      District
                    </label>
                    <select
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                    >
                      {TAMIL_NADU_DISTRICTS.map((d) => (
                        <option key={d.slug} value={d.slug}>
                          {locale === "ta" ? d.nameTa : d.nameEn}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {t.auth.emailLabel}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {t.auth.passwordLabel}
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
              </div>

              <button
                type="submit"
                disabled={pwStatus.type === "loading"}
                className="min-h-[46px] w-full rounded-xl bg-[#8B1428] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
              >
                {pwStatus.type === "loading"
                  ? "Processing..."
                  : mode === "signin"
                  ? t.auth.signInBtn
                  : t.auth.signUpBtn}
              </button>
            </form>

            {pwStatus.message && (
              <div
                className={`mt-4 flex items-start gap-2 rounded-xl p-3 text-xs ${
                  pwStatus.type === "success"
                    ? "bg-emerald-50 text-emerald-800"
                    : "bg-rose-50 text-rose-800"
                }`}
              >
                {pwStatus.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                )}
                <span>{pwStatus.message}</span>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {/* Gmail OTP */}
            <div className="rounded-2xl border border-[#EAD9BF] bg-[#FFF8EC] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#29221E]">
                  <Mail className="h-4 w-4 text-[#8B1428]" />
                  <span>{t.auth.gmailLabel}</span>
                </div>
                <span className="text-[10px] font-semibold text-[#5E524C]">
                  {supabaseReady ? "Ready" : "Env Required"}
                </span>
              </div>

              <form onSubmit={handleSendGmailOtp} className="space-y-3">
                <input
                  type="email"
                  required
                  value={gmail}
                  onChange={(e) => setGmail(e.target.value)}
                  placeholder={t.auth.gmailPlaceholder}
                  className="w-full rounded-xl border border-[#C9A24A]/50 bg-white px-3 py-2 text-xs sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={emailStatus.type === "loading"}
                  className="min-h-[42px] w-full rounded-xl bg-[#8B1428] px-3 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
                >
                  {t.auth.sendGmailOtp}
                </button>
              </form>

              {emailStatus.message && (
                <p className="mt-3 text-xs text-[#29221E]">{emailStatus.message}</p>
              )}
            </div>

            {/* Mobile OTP */}
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-xs font-bold text-[#29221E]">
                  <Phone className="h-4 w-4 text-[#C9A24A]" />
                  <span>{t.auth.mobileLabel}</span>
                </div>
                <span className="rounded-full bg-[#8B1428] px-2.5 py-0.5 text-[10px] font-semibold text-[#C9A24A]">
                  {smsReady ? smsProvider : "Pending Integration"}
                </span>
              </div>

              {!smsReady && (
                <p className="mb-3 text-[11px] leading-relaxed text-amber-900">
                  {t.auth.pendingSmsDesc}
                </p>
              )}

              <form onSubmit={handleRequestMobileOtp} className="space-y-3">
                <input
                  type="tel"
                  required
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder={t.auth.mobilePlaceholder}
                  className="w-full rounded-xl border border-[#C9A24A]/35 bg-white px-3 py-2 text-xs sm:text-sm"
                />
                <button
                  type="submit"
                  disabled={mobileStatus.type === "loading"}
                  className="min-h-[42px] w-full rounded-xl border border-violet-700 bg-white px-3 py-2 text-xs font-semibold text-[#8B1428] hover:bg-[#FFF8EC]"
                >
                  {t.auth.sendMobileOtp}
                </button>
              </form>

              {mobileStatus.message && (
                <p className="mt-3 text-xs text-amber-900">{mobileStatus.message}</p>
              )}
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs text-[#5E524C]">{t.auth.bookingGateNotice}</p>
    </div>
  );
}
