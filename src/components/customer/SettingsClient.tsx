"use client";

import { useState } from "react";
import { Settings } from "lucide-react";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import type { UserProfile } from "@/types/domain";

export function SettingsClient({ profile }: { profile: UserProfile | null }) {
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
      setMsg(res.ok ? "Settings saved." : data.error ?? "Unable to save settings.");
    } catch {
      setMsg("Language updated locally; sign in with Supabase connected to sync profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1615]">
          {t.customer.settingsTitle}
        </h1>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#E8DBC5] bg-white p-6 space-y-4 max-w-2xl"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#1B1615]">
          <Settings className="h-4 w-4 text-[#7C1D26]" />
          <span>Profile & Regional Preferences</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3F3735]">
            Full Name
          </label>
          <input
            type="text"
            required
            minLength={2}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3.5 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Preferred District
            </label>
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            >
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {locale === "ta" ? d.nameTa : d.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Language (தமிழ் / English)
            </label>
            <select
              value={preferredLanguage}
              onChange={(e) =>
                setPreferredLanguage(e.target.value === "ta" ? "ta" : "en")
              }
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            >
              <option value="en">English</option>
              <option value="ta">தமிழ் (Tamil)</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-[#7C1D26] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#581219] disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save Settings"}
        </button>

        {msg && (
          <p className="rounded-xl bg-[#F4ECE0] p-3 text-xs text-[#1B1615]">
            {msg}
          </p>
        )}
      </form>
    </div>
  );
}
