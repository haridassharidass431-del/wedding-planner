"use client";

import { useState } from "react";
import { AlertCircle, CheckCircle2, Mail, Phone, Settings } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { UserProfile } from "@/types/domain";

export function SettingsClient({
  profile,
  smsReady,
}: {
  profile: UserProfile | null;
  smsReady?: boolean;
}) {
  const { locale, setLocale, t } = useLanguage();
  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [district, setDistrict] = useState(profile?.district ?? "thiruvarur");
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "ta">(
    profile?.preferred_language ?? locale
  );
  const [msg, setMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    setLocale(preferredLanguage);

    try {
      const res = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          district,
          preferredLanguage,
        }),
      });
      const data = await res.json();
      setMsg(
        res.ok
          ? locale === "ta"
            ? "அமைப்புகள் சேமிக்கப்பட்டன."
            : "Settings saved."
          : data.error ?? "Unable to save settings."
      );
    } catch {
      setMsg(
        locale === "ta"
          ? "மொழி மாற்றப்பட்டது."
          : "Language updated locally; sign in with Supabase connected to sync profile."
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          {t.customer.settingsTitle}
        </h1>
      </div>

      {/* Verification Status Summary */}
      {profile && (
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#29221E]">
                <Mail className="h-4 w-4 text-[#8B1428]" />
                {locale === "ta" ? "Gmail சரிபார்ப்பு" : "Gmail Status"}
              </span>
              {profile.email_verified ? (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                  {locale === "ta" ? "உறுதி" : "Verified"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5" />{" "}
                  {locale === "ta" ? "நிலுவை" : "Pending"}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#5E524C]">
              {profile.email ?? "—"}
            </p>
          </div>

          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="inline-flex items-center gap-1.5 text-[#29221E]">
                <Phone className="h-4 w-4 text-[#C9A24A]" />
                {locale === "ta" ? "மொபைல் OTP" : "Mobile OTP"}
              </span>
              {profile.mobile_verified ? (
                <span className="inline-flex items-center gap-1 text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                  {locale === "ta" ? "உறுதி" : "Verified"}
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-amber-800">
                  <AlertCircle className="h-3.5 w-3.5" />{" "}
                  {smsReady
                    ? locale === "ta"
                      ? "நிலுவை"
                      : "Pending"
                    : locale === "ta"
                    ? "SMS இணைப்பு இல்லை"
                    : "SMS Pending"}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#5E524C]">
              {profile.mobile_number ??
                (locale === "ta" ? "மொபைல் எண் இணைக்கப்படவில்லை" : "Not verified")}
            </p>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#29221E]">
          <Settings className="h-4 w-4 text-[#8B1428]" />
          <span>
            {locale === "ta"
              ? "பெயர், ஊர் & மொழி விருப்பங்கள்"
              : "Name, District & Language"}
          </span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#29221E]">
            {locale === "ta" ? "முழு பெயர்" : "Full Name"}
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder={locale === "ta" ? "உங்கள் பெயர்" : "Your full name"}
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3.5 py-2.5 text-sm focus:border-[#8B1428] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              {locale === "ta" ? "மாவட்டம்" : "Preferred District"}
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2.5 text-sm"
            >
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {locale === "ta" ? d.nameTa : d.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              {locale === "ta" ? "மொழி (தமிழ் / English)" : "Language"}
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) =>
                setPreferredLanguage(e.target.value === "ta" ? "ta" : "en")
              }
              className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2.5 text-sm"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="min-h-[44px] rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
        >
          {saving
            ? locale === "ta"
              ? "சேமிக்கிறது..."
              : "Saving..."
            : locale === "ta"
            ? "சேமிக்கவும்"
            : "Save Settings"}
        </button>

        {msg && (
          <p className="rounded-xl bg-slate-100 p-3 text-xs text-[#29221E]">
            {msg}
          </p>
        )}
      </form>
    </div>
  );
}
