"use client";

import Link from "next/link";
import { useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  ImagePlus,
  ShieldAlert,
  ShieldCheck,
  Store,
} from "lucide-react";
import {
  LocationSelector,
  type LocationSelectionValue,
} from "@/components/common/LocationSelector";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { MAHAL_FACILITIES } from "@/lib/constants/locations";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils/format";

export function VendorRegisterClient({
  supabaseReady = false,
  isAuthenticated = false,
  emailVerified = false,
  mobileVerified = false,
  existingVendorStatus = "none",
  initialOwnerName = "",
  initialEmail = "",
  initialMobile = "",
}: {
  supabaseReady?: boolean;
  isAuthenticated?: boolean;
  emailVerified?: boolean;
  mobileVerified?: boolean;
  existingVendorStatus?: "none" | "pending" | "approved" | "rejected" | "suspended";
  initialOwnerName?: string;
  initialEmail?: string;
  initialMobile?: string;
}) {
  const { locale, t } = useLanguage();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [ownerFullName, setOwnerFullName] = useState(initialOwnerName);
  const [businessNameEn, setBusinessNameEn] = useState("");
  const [businessNameTa, setBusinessNameTa] = useState("");
  const [category, setCategory] = useState(EVENT_CATEGORIES[0].slug);
  const [contactEmail, setContactEmail] = useState(initialEmail);
  const [contactMobile, setContactMobile] = useState(initialMobile);

  const [location, setLocation] = useState<LocationSelectionValue>({
    state: "Tamil Nadu",
    district: "thiruvarur",
    town: "Thiruvarur",
    locality: "",
    pinCode: "",
  });
  const [serviceDistricts, setServiceDistricts] = useState<string[]>([
    "thiruvarur",
  ]);
  const [address, setAddress] = useState("");
  const [googleMapsUrl, setGoogleMapsUrl] = useState("");

  const [capacitySeating, setCapacitySeating] = useState("");
  const [capacityDining, setCapacityDining] = useState("");
  const [facilities, setFacilities] = useState<string[]>([
    "ac_hall",
    "dining_hall",
    "parking",
  ]);
  const [startingPriceInr, setStartingPriceInr] = useState("25000");
  const [descriptionEn, setDescriptionEn] = useState("");
  const [gstOrRegNumber, setGstOrRegNumber] = useState("");

  // Optional onboarding media & required verification doc
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [docType, setDocType] = useState<
    "trade_license" | "gst_certificate" | "venue_proof" | "pan_card" | "aadhaar_masked"
  >("trade_license");
  const [docFile, setDocFile] = useState<File | null>(null);

  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedOk, setSubmittedOk] = useState(false);

  const isDualVerified = emailVerified && mobileVerified;

  function toggleFacility(id: string) {
    setFacilities((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  function toggleServiceDistrict(slug: string) {
    setServiceDistricts((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function uploadAsset(
    bucket: "vendor-media" | "vendor-documents",
    file: File
  ): Promise<{ path: string; publicUrl?: string } | null> {
    const supabase = createSupabaseBrowserClient();
    if (!supabase) return null;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) {
      throw new Error(error.message);
    }

    if (bucket === "vendor-media") {
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
      return { path, publicUrl: pub.publicUrl };
    }
    return { path };
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/vendors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerFullName: ownerFullName.trim() || undefined,
          businessNameEn,
          businessNameTa: businessNameTa || undefined,
          category,
          state: location.state || "Tamil Nadu",
          district: location.district || "thiruvarur",
          townCity: location.town || undefined,
          locality: location.locality || undefined,
          pinCode: location.pinCode || undefined,
          address,
          googleMapsUrl: googleMapsUrl || undefined,
          capacitySeating: capacitySeating ? Number(capacitySeating) : null,
          capacityDining: capacityDining ? Number(capacityDining) : null,
          facilities,
          serviceDistricts:
            serviceDistricts.length > 0
              ? serviceDistricts
              : [location.district || "thiruvarur"],
          contactEmail,
          contactMobile,
          gstOrRegNumber: gstOrRegNumber || undefined,
          startingPriceInr: Number(startingPriceInr) || 0,
          descriptionEn,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setFeedback({
          type: "error",
          text: data.error ?? data.message ?? "Registration failed.",
        });
        return;
      }

      // Upload logo / business cover & verification document when selected
      const uploadNotes: string[] = [];
      if (logoFile) {
        try {
          const uploadedLogo = await uploadAsset("vendor-media", logoFile);
          if (uploadedLogo) {
            await fetch("/api/vendor/media", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                mediaKind: "photo",
                storagePath: uploadedLogo.path,
                publicUrl: uploadedLogo.publicUrl,
                captionEn: "Business Logo / Profile Photo",
                isCover: true,
              }),
            });
            uploadNotes.push("Logo uploaded for moderation");
          }
        } catch (err) {
          uploadNotes.push(
            `Logo skipped: ${err instanceof Error ? err.message : "upload error"}`
          );
        }
      }

      if (docFile) {
        try {
          const uploadedDoc = await uploadAsset("vendor-documents", docFile);
          if (uploadedDoc) {
            await fetch("/api/vendor/verifications", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                documentType: docType,
                storagePath: uploadedDoc.path,
                documentNumberMasked: gstOrRegNumber || undefined,
              }),
            });
            uploadNotes.push("Verification document submitted");
          }
        } catch (err) {
          uploadNotes.push(
            `Document skipped: ${
              err instanceof Error ? err.message : "upload error"
            }`
          );
        }
      }

      setSubmittedOk(true);
      setFeedback({
        type: "success",
        text: `${data.message}${
          uploadNotes.length > 0 ? ` (${uploadNotes.join(", ")})` : ""
        }`,
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while submitting vendor registration.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3D6] px-3 py-1 text-xs font-semibold text-[#7A5B14]">
          <Store className="h-3.5 w-3.5 text-[#8B1428]" />
          <span>
            {locale === "ta"
              ? "விற்பனையாளர் எளிய பதிவு (இலவசம்)"
              : "Simple 3-Step Partner & Mahal Onboarding (Free)"}
          </span>
        </div>
        <h1 className="font-display mt-3 text-2xl sm:text-3xl font-bold text-[#29221E]">
          {locale === "ta"
            ? "உங்கள் மஹால் / நிகழ்வு வணிகத்தை இணையுங்கள்"
            : "Register Your Mahal or Event Business"}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5E524C]">
          {locale === "ta"
            ? "படிப்படியாக விவரங்களை நிரப்புங்கள். HAVENTRA நிர்வாக ஒப்புதலுக்குப் பிறகு வாடிக்கையாளர்கள் உங்களைப் பார்ப்பார்கள்."
            : "Complete 3 guided steps. HAVENTRA Admin reviews your verification documents and business photos before public listing."}
        </p>
      </div>

      {/* Existing Application Banner */}
      {existingVendorStatus !== "none" && (
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-xs text-emerald-900 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2">
            <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-emerald-700" />
            <div>
              <p className="font-bold">
                {locale === "ta"
                  ? `உங்கள் வணிக விண்ணப்ப நிலை: ${existingVendorStatus.toUpperCase()}`
                  : `Existing Vendor Profile Found (${existingVendorStatus.toUpperCase()})`}
              </p>
              <p className="mt-0.5">
                {locale === "ta"
                  ? "உங்கள் வணிக விவரங்களைப் புதுப்பிக்க Vendor Studio-வுக்குச் செல்லவும்."
                  : "Visit your Vendor Studio to edit details, upload portfolio photos, or track approval."}
              </p>
            </div>
          </div>
          <Link
            href="/vendor"
            className="min-h-[40px] inline-flex items-center justify-center rounded-xl bg-emerald-700 px-4 py-2 font-semibold text-white shrink-0"
          >
            {t.nav.vendorDashboard} →
          </Link>
        </div>
      )}

      {/* Auth / Dual-Verification Gate Banner */}
      {(!supabaseReady || !isAuthenticated || !isDualVerified) && (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#8B1428]" />
            <div>
              <p className="font-bold">
                {!supabaseReady
                  ? "Supabase Environment Not Configured"
                  : !isAuthenticated
                  ? locale === "ta"
                    ? "விற்பனையாளர் பதிவுக்கு உள்நுழைவு தேவை"
                    : "Sign In Required Before Submitting"
                  : locale === "ta"
                  ? "Gmail & மொபைல் எண் சரிபார்ப்பு அவசியம்"
                  : "Verified Gmail & Mobile Number Required"}
              </p>
              <p className="mt-0.5">
                {locale === "ta"
                  ? "சரிபார்க்கப்பட்ட Gmail மற்றும் மொபைல் எண் உள்ள கணக்குகள் மட்டுமே விற்பனையாளராகப் பதிவு செய்ய முடியும்."
                  : "To protect customers, HAVENTRA requires both verified Gmail and mobile OTP verification before submitting a vendor application."}
              </p>
            </div>
          </div>
          <Link
            href="/login?redirectTo=/vendor/register"
            className="min-h-[40px] inline-flex items-center justify-center shrink-0 rounded-xl bg-[#8B1428] px-4 py-2 font-semibold text-white"
          >
            {isAuthenticated
              ? locale === "ta"
                ? "சரிபார்ப்புக்குச் செல்ல"
                : "Verify Account"
              : t.nav.signIn}
          </Link>
        </div>
      )}

      {/* Step Progress */}
      <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
        {[
          { num: 1 as const, en: "1. Business & Logo", ta: "1. வணிகம்" },
          { num: 2 as const, en: "2. Location & Areas", ta: "2. இடம்" },
          { num: 3 as const, en: "3. KYC & Price", ta: "3. ஆவணம் & விலை" },
        ].map((item) => (
          <button
            key={item.num}
            type="button"
            onClick={() => setStep(item.num)}
            className={`min-h-[44px] rounded-xl px-2 py-2 transition ${
              step === item.num
                ? "bg-[#8B1428] text-white"
                : step > item.num
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : "bg-white border border-[#C9A24A]/35 text-[#5E524C]"
            }`}
          >
            {locale === "ta" ? item.ta : item.en}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-[#C9A24A]/35 bg-white p-5 sm:p-6 shadow-xs"
      >
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta" ? "விண்ணப்பதாரர் / உரிமையாளர் பெயர் *" : "Your Full Name (Owner / Manager) *"}
              </label>
              <input
                type="text"
                required
                minLength={2}
                value={ownerFullName}
                onChange={(e) => setOwnerFullName(e.target.value)}
                placeholder="e.g. Karthikeyan S"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {locale === "ta" ? "வணிக Gmail *" : "Business Gmail *"}
                </label>
                <input
                  type="email"
                  required
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="vendor@gmail.com"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {locale === "ta" ? "மொபைல் எண் (+91) *" : "Mobile Number (+91) *"}
                </label>
                <input
                  type="tel"
                  required
                  value={contactMobile}
                  onChange={(e) => setContactMobile(e.target.value)}
                  placeholder="+919876543210"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta"
                  ? "மஹால் / வணிகப் பெயர் (ஆங்கிலம்) *"
                  : "Mahal / Business Name (English) *"}
              </label>
              <input
                type="text"
                required
                value={businessNameEn}
                onChange={(e) => setBusinessNameEn(e.target.value)}
                placeholder="e.g. Sri Murugan Kalyana Mahal"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta"
                  ? "வணிகப் பெயர் (தமிழ் - விருப்பம்)"
                  : "Mahal / Business Name (Tamil - Optional)"}
              </label>
              <input
                type="text"
                value={businessNameTa}
                onChange={(e) => setBusinessNameTa(e.target.value)}
                placeholder="எ.கா. ஸ்ரீ முருகன் கல்யாண மஹால்"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta" ? "சேவை வகை *" : "Vendor Category *"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2.5 text-sm"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {locale === "ta" ? c.nameTa : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            {/* Profile Photo / Business Logo */}
            <div>
              <label className="block text-xs font-semibold text-[#29221E] mb-1.5">
                {locale === "ta"
                  ? "சுயவிவரப் படம் / வணிக சின்னம் (JPG, PNG, WEBP)"
                  : "Profile Photo / Business Logo (JPG, PNG, WEBP)"}
              </label>
              <label className="min-h-[54px] flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A24A] bg-[#FFF8EC] p-3 text-xs font-semibold text-[#7A5B14]">
                <ImagePlus className="h-4 w-4 text-[#8B1428]" />
                <span>
                  {logoFile
                    ? `Selected: ${logoFile.name}`
                    : locale === "ta"
                    ? "படம் / சின்னம் தேர்ந்தெடுக்க"
                    : "Choose Business Logo or Cover Photo"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setLogoFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <button
              type="button"
              disabled={
                businessNameEn.trim().length < 3 ||
                ownerFullName.trim().length < 2 ||
                !contactEmail ||
                !contactMobile
              }
              onClick={() => setStep(2)}
              className="min-h-[46px] w-full rounded-xl bg-[#8B1428] px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {locale === "ta"
                ? "அடுத்து: இடம் & சேவை பகுதிகள் →"
                : "Next: Location & Service Area →"}
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <LocationSelector value={location} onChange={setLocation} compact />

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta" ? "முழு வணிக முகவரி *" : "Full Business Street Address *"}
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Street, Landmark, Town, PIN"
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta"
                  ? "Google Maps இணைப்பு (விருப்பம்)"
                  : "Google Maps Share Link (Optional)"}
              </label>
              <input
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://www.google.com/maps/..."
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Service Area Districts */}
            <div>
              <label className="block text-xs font-semibold text-[#29221E] mb-1.5">
                {locale === "ta"
                  ? "நீங்கள் சேவை செய்யும் மாவட்டங்கள்"
                  : "Service Districts Covered (All Tamil Nadu)"}
              </label>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] p-2.5">
                {TAMIL_NADU_DISTRICTS.map((d) => {
                  const selected = serviceDistricts.includes(d.slug);
                  return (
                    <button
                      key={d.slug}
                      type="button"
                      onClick={() => toggleServiceDistrict(d.slug)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                        selected
                          ? "bg-[#8B1428] text-white"
                          : "bg-white border border-[#C9A24A]/35 text-[#29221E]"
                      }`}
                    >
                      {locale === "ta" ? d.nameTa : d.nameEn}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStep(1)}
                className="min-h-[46px] rounded-xl border border-[#C9A24A]/50 text-xs font-semibold text-[#29221E]"
              >
                ← {locale === "ta" ? "பின்" : "Back"}
              </button>
              <button
                type="button"
                disabled={!location.district || address.trim().length < 5}
                onClick={() => setStep(3)}
                className="min-h-[46px] rounded-xl bg-[#8B1428] text-xs font-semibold text-white disabled:opacity-50"
              >
                {locale === "ta" ? "அடுத்து: ஆவணம் & விலை →" : "Next: KYC & Price →"}
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            {category === "kalyana-mandapam" && (
              <>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold text-[#29221E]">
                      {locale === "ta"
                        ? "அரங்கு இருக்கை கொள்ளளவு"
                        : "Hall Seating Capacity"}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={capacitySeating}
                      onChange={(e) => setCapacitySeating(e.target.value)}
                      placeholder="e.g. 800"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#29221E]">
                      {locale === "ta"
                        ? "உணவுக்கூட கொள்ளளவு"
                        : "Dining Hall Capacity"}
                    </label>
                    <input
                      type="number"
                      min={10}
                      value={capacityDining}
                      onChange={(e) => setCapacityDining(e.target.value)}
                      placeholder="e.g. 300"
                      className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#29221E] mb-1.5">
                    {locale === "ta" ? "மஹால் வசதிகள்" : "Mahal Facilities"}
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {MAHAL_FACILITIES.map((fac) => {
                      const active = facilities.includes(fac.id);
                      return (
                        <button
                          key={fac.id}
                          type="button"
                          onClick={() => toggleFacility(fac.id)}
                          className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                            active
                              ? "bg-[#8B1428] text-white"
                              : "bg-[#FFF8EC] border border-[#C9A24A]/35 text-[#29221E]"
                          }`}
                        >
                          {locale === "ta" ? fac.ta : fac.en}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {locale === "ta"
                    ? "தொடக்க விலை / வாடகை (INR ₹) *"
                    : "Starting Price / Rental (INR ₹) *"}
                </label>
                <input
                  type="number"
                  required
                  min={500}
                  value={startingPriceInr}
                  onChange={(e) => setStartingPriceInr(e.target.value)}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
                <p className="mt-1 text-[11px] text-[#5E524C]">
                  Preview:{" "}
                  <strong>{formatINR(Number(startingPriceInr) || 0)}</strong>
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#29221E]">
                  {locale === "ta"
                    ? "GST / பதிவு எண் (விருப்பம்)"
                    : "GST / Trade License Number (Optional)"}
                </label>
                <input
                  type="text"
                  value={gstOrRegNumber}
                  onChange={(e) => setGstOrRegNumber(e.target.value)}
                  placeholder="Optional registration ref"
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta"
                  ? "உங்கள் சேவை பற்றிய விவரம் *"
                  : "Short Description About Your Mahal / Services *"}
              </label>
              <textarea
                rows={3}
                required
                minLength={20}
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                placeholder="Describe hall capacity, facilities, parking, or event experience..."
                className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3.5 py-2.5 text-sm"
              />
            </div>

            {/* Required Verification Document */}
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-[#FFF8EC] p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-[#29221E]">
                <FileCheck2 className="h-4 w-4 text-[#8B1428]" />
                <span>
                  {locale === "ta"
                    ? "வணிக சரிபார்ப்பு ஆவணம் (தனிப்பட்ட முறையில் பாதுகாப்பானது)"
                    : "Verification Document (Stored Privately for Admin Review)"}
                </span>
              </div>
              <select
                value={docType}
                onChange={(e) =>
                  setDocType(
                    e.target.value as
                      | "trade_license"
                      | "gst_certificate"
                      | "venue_proof"
                      | "pan_card"
                      | "aadhaar_masked"
                  )
                }
                className="min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-white px-3 py-2 text-xs"
              >
                <option value="trade_license">Trade / Shop License</option>
                <option value="gst_certificate">GST Certificate</option>
                <option value="venue_proof">Venue Ownership / Lease Proof</option>
                <option value="pan_card">PAN Card</option>
                <option value="aadhaar_masked">Masked Aadhaar</option>
              </select>

              <label className="min-h-[50px] flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1428] bg-white p-3 text-xs font-semibold text-[#8B1428]">
                <FileCheck2 className="h-4 w-4" />
                <span>
                  {docFile
                    ? `Attached: ${docFile.name}`
                    : locale === "ta"
                    ? "PDF அல்லது படத்தைத் தேர்ந்தெடுக்கவும்"
                    : "Attach Verification PDF / JPG / PNG"}
                </span>
                <input
                  type="file"
                  accept="application/pdf,image/jpeg,image/png"
                  className="hidden"
                  onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>
                {locale === "ta"
                  ? "சமர்ப்பித்த பிறகு HAVENTRA நிர்வாக குழு உங்கள் விவரங்களையும் ஆவணங்களையும் சரிபார்த்து ஒப்புதல் அளிக்கும் வரை பொதுவில் தோன்றாது."
                  : "Unapproved vendors stay pending and do not appear publicly until verified and approved by HAVENTRA Admin."}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-[46px] rounded-xl border border-[#C9A24A]/50 text-xs font-semibold text-[#29221E]"
              >
                ← {locale === "ta" ? "பின்" : "Back"}
              </button>
              <button
                type="submit"
                disabled={submitting || descriptionEn.trim().length < 20}
                className="min-h-[46px] rounded-xl bg-[#8B1428] px-4 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
              >
                {submitting
                  ? locale === "ta"
                    ? "அனுப்புகிறது..."
                    : "Submitting..."
                  : locale === "ta"
                  ? "விண்ணப்பத்தைச் சமர்ப்பி"
                  : "Submit for Approval"}
              </button>
            </div>
          </div>
        )}

        {feedback && (
          <div
            className={`space-y-2 rounded-xl p-3 text-xs ${
              feedback.type === "success"
                ? "bg-emerald-50 text-emerald-800"
                : "bg-rose-50 text-rose-800"
            }`}
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{feedback.text}</span>
            </div>
            {submittedOk && (
              <Link
                href="/vendor"
                className="inline-flex min-h-[38px] items-center rounded-lg bg-emerald-700 px-3.5 py-1.5 font-semibold text-white"
              >
                {locale === "ta" ? "விற்பனையாளர் தளத்திற்குச் செல்ல →" : "Open Vendor Studio →"}
              </Link>
            )}
          </div>
        )}
      </form>
    </div>
  );
}
