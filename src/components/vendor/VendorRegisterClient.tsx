"use client";

import { useState } from "react";
import { ShieldAlert, Store } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function VendorRegisterClient() {
  const { locale } = useLanguage();
  const [businessNameEn, setBusinessNameEn] = useState("");
  const [businessNameTa, setBusinessNameTa] = useState("");
  const [category, setCategory] = useState(EVENT_CATEGORIES[0].slug);
  const [district, setDistrict] = useState(TAMIL_NADU_DISTRICTS[0].slug);
  const [address, setAddress] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMobile, setContactMobile] = useState("");
  const [startingPriceInr, setStartingPriceInr] = useState("25000");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [feedback, setFeedback] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          businessNameEn,
          businessNameTa: businessNameTa || undefined,
          category,
          district,
          address,
          contactEmail,
          contactMobile,
          startingPriceInr: Number(startingPriceInr) || 0,
          descriptionEn,
        }),
      });
      const data = await res.json();
      setFeedback(data.message ?? data.error ?? "Submission processed.");
    } catch {
      setFeedback("Network error while submitting vendor registration.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="mb-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5E6C4] px-3 py-1 text-xs font-semibold text-[#6E490E]">
          <Store className="h-3.5 w-3.5 text-[#7C1D26]" />
          <span>HAVENTRA Partner Onboarding</span>
        </div>
        <h1 className="font-display mt-3 text-3xl font-bold text-[#1B1615]">
          {locale === "ta"
            ? "விற்பனையாளர் வணிகப் பதிவு"
            : "Register Your Event Business"}
        </h1>
        <p className="mt-1 text-sm text-[#5F5551]">
          {locale === "ta"
            ? "சரிபார்க்கப்பட்ட Gmail மற்றும் மொபைல் எண் அவசியம். நிர்வாக ஒப்புதலுக்குப் பிறகே பட்டியலில் சேர்க்கப்படும்."
            : "Requires verified Gmail and mobile number. Applications stay pending until manually approved by a HAVENTRA administrator."}
        </p>
      </div>

      <div className="mb-6 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          Manual HAVENTRA Admin review is strictly enforced via PostgreSQL RLS and triggers before any vendor appears in public search results.
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-[#E8DBC5] bg-white p-6 shadow-xs"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Business Name (English) *
            </label>
            <input
              type="text"
              required
              value={businessNameEn}
              onChange={(e) => setBusinessNameEn(e.target.value)}
              placeholder="e.g. Sri Murugan Mandapam"
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Business Name (Tamil)
            </label>
            <input
              type="text"
              value={businessNameTa}
              onChange={(e) => setBusinessNameTa(e.target.value)}
              placeholder="எ.கா. ஸ்ரீ முருகன் மண்டபம்"
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            >
              {EVENT_CATEGORIES.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {locale === "ta" ? c.nameTa : c.nameEn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Tamil Nadu District *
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
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Business Gmail *
            </label>
            <input
              type="email"
              required
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="vendor@gmail.com"
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Mobile (+91) *
            </label>
            <input
              type="tel"
              required
              value={contactMobile}
              onChange={(e) => setContactMobile(e.target.value)}
              placeholder="+919876543210"
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Starting Price (INR) *
            </label>
            <input
              type="number"
              required
              min={500}
              value={startingPriceInr}
              onChange={(e) => setStartingPriceInr(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3F3735]">
            Full Venue / Business Address *
          </label>
          <input
            type="text"
            required
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Street, Landmark, City, Tamil Nadu PIN"
            className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3F3735]">
            Business Description *
          </label>
          <textarea
            rows={3}
            required
            minLength={20}
            value={descriptionEn}
            onChange={(e) => setDescriptionEn(e.target.value)}
            placeholder="Describe your event expertise, capacity, and Tamil Nadu service coverage..."
            className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-[#7C1D26] px-4 py-3 text-sm font-semibold text-white hover:bg-[#581219] disabled:opacity-60"
        >
          {submitting ? "Submitting..." : "Submit for Admin Verification"}
        </button>

        {feedback && (
          <p className="rounded-xl bg-[#F4ECE0] p-3 text-xs text-[#1B1615]">
            {feedback}
          </p>
        )}
      </form>
    </div>
  );
}
