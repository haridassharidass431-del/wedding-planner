"use client";

import Image from "next/image";
import { useState } from "react";
import {
  CheckCircle2,
  FileCheck2,
  Save,
  Star,
  Trash2,
  Upload,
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
import type {
  VendorMediaItem,
  VendorSummary,
  VendorVerificationItem,
} from "@/types/domain";

export function VendorBusinessProfileTab({
  vendor,
  ownerFullName: initialOwnerName,
  isAuthenticated,
  mediaList,
  verifications,
  onVendorUpdated,
  onMediaChange,
  onVerificationAdded,
  onFeedback,
}: {
  vendor: VendorSummary | null;
  ownerFullName: string;
  isAuthenticated: boolean;
  mediaList: VendorMediaItem[];
  verifications: VendorVerificationItem[];
  onVendorUpdated: (next: VendorSummary) => void;
  onMediaChange: (next: VendorMediaItem[]) => void;
  onVerificationAdded: (next: VendorVerificationItem) => void;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();

  const [ownerFullName, setOwnerFullName] = useState(initialOwnerName);
  const [businessNameEn, setBusinessNameEn] = useState(
    vendor?.business_name_en ?? ""
  );
  const [businessNameTa, setBusinessNameTa] = useState(
    vendor?.business_name_ta ?? ""
  );
  const [category, setCategory] = useState(
    vendor?.category ?? EVENT_CATEGORIES[0].slug
  );
  const [location, setLocation] = useState<LocationSelectionValue>({
    state: vendor?.state ?? "Tamil Nadu",
    district: vendor?.district ?? "thiruvarur",
    town: vendor?.town_city ?? "",
    locality: vendor?.locality ?? "",
    pinCode: vendor?.pin_code ?? "",
  });
  const [serviceDistricts, setServiceDistricts] = useState<string[]>(
    vendor?.service_districts ?? (vendor?.district ? [vendor.district] : ["thiruvarur"])
  );
  const [address, setAddress] = useState(vendor?.address ?? "");
  const [googleMapsUrl, setGoogleMapsUrl] = useState(
    vendor?.google_maps_url ?? ""
  );
  const [contactEmail, setContactEmail] = useState(vendor?.contact_email ?? "");
  const [contactMobile, setContactMobile] = useState(
    vendor?.contact_mobile ?? ""
  );
  const [startingPriceInr, setStartingPriceInr] = useState(
    String(vendor?.starting_price_inr ?? 25000)
  );
  const [capacitySeating, setCapacitySeating] = useState(
    vendor?.capacity_seating ? String(vendor.capacity_seating) : ""
  );
  const [capacityDining, setCapacityDining] = useState(
    vendor?.capacity_dining ? String(vendor.capacity_dining) : ""
  );
  const [facilities, setFacilities] = useState<string[]>(
    vendor?.facilities ?? []
  );
  const [descriptionEn, setDescriptionEn] = useState(
    vendor?.description_en ?? ""
  );
  const [descriptionTa, setDescriptionTa] = useState(
    vendor?.description_ta ?? ""
  );
  const [savingProfile, setSavingProfile] = useState(false);

  const [photoCaption, setPhotoCaption] = useState("");
  const [docType, setDocType] = useState<
    "gst_certificate" | "pan_card" | "aadhaar_masked" | "trade_license" | "venue_proof"
  >("trade_license");

  function toggleDistrict(slug: string) {
    setServiceDistricts((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  function toggleFacility(id: string) {
    setFacilities((prev) =>
      prev.includes(id) ? prev.filter((f) => f !== id) : [...prev, id]
    );
  }

  async function handleSaveBusinessProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!vendor) return;
    setSavingProfile(true);
    onFeedback(null);

    try {
      const res = await fetch("/api/vendor/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ownerFullName: ownerFullName.trim() || undefined,
          businessNameEn,
          businessNameTa,
          category,
          state: location.state || "Tamil Nadu",
          district: location.district || "thiruvarur",
          townCity: location.town,
          locality: location.locality,
          pinCode: location.pinCode,
          address,
          googleMapsUrl,
          capacitySeating: capacitySeating ? Number(capacitySeating) : null,
          capacityDining: capacityDining ? Number(capacityDining) : null,
          facilities,
          serviceDistricts:
            serviceDistricts.length > 0
              ? serviceDistricts
              : [location.district || "thiruvarur"],
          descriptionEn,
          descriptionTa,
          contactEmail,
          contactMobile,
          startingPriceInr: Number(startingPriceInr) || 500,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onFeedback(data.error ?? "Failed to update business profile.");
        return;
      }
      onVendorUpdated({
        ...data.vendor,
        facilities: Array.isArray(data.vendor.facilities)
          ? data.vendor.facilities
          : [],
      });
      onFeedback(
        locale === "ta"
          ? "வணிக சுயவிவரம் சேமிக்கப்பட்டது."
          : "Business profile updated cleanly."
      );
    } catch {
      onFeedback("Network error updating business profile.");
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleStorageUpload(
    bucket: "vendor-media" | "vendor-documents",
    file: File | undefined,
    isCoverPhoto = false
  ) {
    if (!file) return;
    onFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !isAuthenticated) {
      onFeedback("Sign in with Supabase configured to upload files.");
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      onFeedback("Authentication required for uploads.");
      return;
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from(bucket).upload(path, file);
    if (error) {
      onFeedback(error.message);
      return;
    }

    if (bucket === "vendor-media") {
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
      const regRes = await fetch("/api/vendor/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mediaKind: "photo",
          storagePath: path,
          publicUrl: pub.publicUrl,
          captionEn:
            photoCaption.trim() ||
            (isCoverPhoto ? "Business Logo / Cover Photo" : "Portfolio Photo"),
          isCover: isCoverPhoto || mediaList.length === 0,
        }),
      });
      const regData = await regRes.json();
      if (regRes.ok && regData.media) {
        onMediaChange([regData.media, ...mediaList]);
        setPhotoCaption("");
      }
      onFeedback(
        locale === "ta"
          ? "புகைப்படம் பதிவேற்றப்பட்டது. நிர்வாக ஒப்புதலுக்குப் பிறகு பொதுவில் தோன்றும்."
          : "Uploaded! Photos appear publicly once approved by HAVENTRA Admin."
      );
    } else {
      const regRes = await fetch("/api/vendor/verifications", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentType: docType,
          storagePath: path,
        }),
      });
      const regData = await regRes.json();
      if (regRes.ok && regData.verification) {
        onVerificationAdded(regData.verification);
      }
      onFeedback(
        locale === "ta"
          ? "சரிபார்ப்பு ஆவணம் சமர்ப்பிக்கப்பட்டது."
          : "Verification document uploaded privately for Admin review."
      );
    }
  }

  async function handleSetCover(mediaId: string) {
    const res = await fetch("/api/vendor/media", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mediaId, isCover: true }),
    });
    if (res.ok) {
      onMediaChange(
        mediaList.map((m) => ({ ...m, is_cover: m.id === mediaId }))
      );
      onFeedback("Cover photo preference updated.");
    }
  }

  async function handleDeleteMedia(mediaId: string) {
    const res = await fetch(`/api/vendor/media?id=${encodeURIComponent(mediaId)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onMediaChange(mediaList.filter((m) => m.id !== mediaId));
      onFeedback("Photo deleted.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Editable Business Details Form */}
      {vendor && (
        <form
          onSubmit={handleSaveBusinessProfile}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm sm:text-base font-bold text-[#29221E]">
              {locale === "ta"
                ? "வணிக விவரங்களைத் திருத்துக"
                : "Edit Business Profile & Service Locations"}
            </h2>
            <span className="text-[11px] font-medium text-[#8A7D77]">
              Status: <strong>{vendor.approval_status.toUpperCase()}</strong>
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta" ? "உரிமையாளர் பெயர்" : "Owner / Contact Name"}
              </label>
              <input
                type="text"
                value={ownerFullName}
                onChange={(e) => setOwnerFullName(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                {locale === "ta" ? "சேவை வகை" : "Category"}
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              >
                {EVENT_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {locale === "ta" ? c.nameTa : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Business Name (English) *
              </label>
              <input
                type="text"
                required
                value={businessNameEn}
                onChange={(e) => setBusinessNameEn(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Business Name (Tamil)
              </label>
              <input
                type="text"
                value={businessNameTa}
                onChange={(e) => setBusinessNameTa(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Contact Gmail *
              </label>
              <input
                type="email"
                required
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Contact Mobile (+91) *
              </label>
              <input
                type="tel"
                required
                value={contactMobile}
                onChange={(e) => setContactMobile(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>
          </div>

          <LocationSelector value={location} onChange={setLocation} compact />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Business Address *
              </label>
              <input
                type="text"
                required
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Google Maps Link
              </label>
              <input
                type="url"
                value={googleMapsUrl}
                onChange={(e) => setGoogleMapsUrl(e.target.value)}
                placeholder="https://www.google.com/maps/..."
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Starting Price (INR ₹)
              </label>
              <input
                type="number"
                required
                min={500}
                value={startingPriceInr}
                onChange={(e) => setStartingPriceInr(e.target.value)}
                className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
              />
            </div>
            {category === "kalyana-mandapam" && (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#29221E]">
                    Hall Seating
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={capacitySeating}
                    onChange={(e) => setCapacitySeating(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#29221E]">
                    Dining Capacity
                  </label>
                  <input
                    type="number"
                    min={10}
                    value={capacityDining}
                    onChange={(e) => setCapacityDining(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                  />
                </div>
              </>
            )}
          </div>

          {category === "kalyana-mandapam" && (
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
          )}

          {/* Service Districts */}
          <div>
            <label className="block text-xs font-semibold text-[#29221E] mb-1.5">
              {locale === "ta" ? "சேவை மாவட்டங்கள்" : "Service Locations Covered"}
            </label>
            <div className="flex flex-wrap gap-1.5 max-h-28 overflow-y-auto rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] p-2.5">
              {TAMIL_NADU_DISTRICTS.map((d) => {
                const selected = serviceDistricts.includes(d.slug);
                return (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => toggleDistrict(d.slug)}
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

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Description (English) *
              </label>
              <textarea
                rows={3}
                required
                minLength={20}
                value={descriptionEn}
                onChange={(e) => setDescriptionEn(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#29221E]">
                Description (Tamil)
              </label>
              <textarea
                rows={3}
                value={descriptionTa}
                onChange={(e) => setDescriptionTa(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs sm:text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingProfile}
            className="min-h-[44px] inline-flex items-center gap-2 rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            <span>
              {savingProfile
                ? locale === "ta"
                  ? "சேமிக்கிறது..."
                  : "Saving..."
                : locale === "ta"
                ? "வணிக விவரங்களைச் சேமி"
                : "Save Business Profile"}
            </span>
          </button>
        </form>
      )}

      {/* Upload Portfolio Photos & Verification Documents */}
      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#29221E]">
            {locale === "ta"
              ? "வணிகப் புகைப்படம் & போர்ட்ஃபோலியோ"
              : "Upload Business & Portfolio Photos"}
          </h2>
          <p className="text-xs text-[#5E524C]">
            {locale === "ta"
              ? "நிர்வாகம் சரிபார்த்த பிறகே புகைப்படங்கள் பொதுவில் காட்டப்படும் (JPG, PNG, WEBP)."
              : "Add real photos of your venue, catering, decor, or team. Admin reviews before public display."}
          </p>
          <input
            type="text"
            value={photoCaption}
            onChange={(e) => setPhotoCaption(e.target.value)}
            placeholder="Optional photo caption (e.g. Main Wedding Mandapam)"
            className="min-h-[40px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
          />
          <label className="min-h-[54px] flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A24A] bg-[#FFF8EC] p-4 text-xs font-semibold text-[#7A5B14]">
            <Upload className="h-4 w-4" />
            <span>
              {locale === "ta" ? "புகைப்படம் தேர்ந்தெடுக்க" : "Choose Photo to Upload"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={(e) =>
                handleStorageUpload("vendor-media", e.target.files?.[0])
              }
            />
          </label>
        </div>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#29221E]">
            {locale === "ta"
              ? "சரிபார்ப்பு ஆவணங்கள் (பாதுகாப்பானது)"
              : "Upload Verification Document (Private)"}
          </h2>
          <select
            value={docType}
            onChange={(e) =>
              setDocType(
                e.target.value as
                  | "gst_certificate"
                  | "pan_card"
                  | "aadhaar_masked"
                  | "trade_license"
                  | "venue_proof"
              )
            }
            className="min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs"
          >
            <option value="trade_license">Trade / Shop License</option>
            <option value="gst_certificate">GST Certificate</option>
            <option value="venue_proof">Venue Ownership / Lease Proof</option>
            <option value="pan_card">PAN Card</option>
            <option value="aadhaar_masked">Masked Aadhaar</option>
          </select>
          <label className="min-h-[54px] flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#8B1428] bg-[#FFF8EC] p-4 text-xs font-semibold text-[#8B1428]">
            <Upload className="h-4 w-4" />
            <span>
              {locale === "ta" ? "ஆவணம் பதிவேற்றுக" : "Select PDF or Image"}
            </span>
            <input
              type="file"
              accept="application/pdf,image/jpeg,image/png"
              className="hidden"
              onChange={(e) =>
                handleStorageUpload("vendor-documents", e.target.files?.[0])
              }
            />
          </label>

          {verifications.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-[#F4ECE0]">
              {verifications.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between rounded-lg bg-[#FFF8EC] px-3 py-2 text-[11px]"
                >
                  <span className="inline-flex items-center gap-1.5 font-semibold text-[#29221E]">
                    <FileCheck2 className="h-3.5 w-3.5 text-[#8B1428]" />
                    {doc.document_type.replace("_", " ")}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                    <CheckCircle2 className="h-3 w-3" />
                    {doc.verification_status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Portfolio Grid */}
      {mediaList.length > 0 && (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
          <h3 className="text-sm font-bold text-[#29221E]">
            {locale === "ta" ? "உங்கள் போர்ட்ஃபோலியோ புகைப்படங்கள்" : "Your Business Portfolio"}
          </h3>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3">
            {mediaList.map((m) => (
              <div
                key={m.id}
                className="group relative overflow-hidden rounded-xl border border-[#EAD9BF] bg-[#FFF8EC]"
              >
                <div className="relative aspect-[16/10] w-full bg-[#EFE5D5]">
                  {m.public_url && (
                    <Image
                      src={m.public_url}
                      alt={m.caption_en ?? "Vendor photo"}
                      fill
                      sizes="240px"
                      className="object-cover"
                    />
                  )}
                  <span className="absolute left-2 top-2 rounded-full bg-black/75 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    {m.moderation_status}
                  </span>
                  {m.is_cover && (
                    <span className="absolute right-2 top-2 rounded-full bg-[#8B1428] px-2 py-0.5 text-[10px] font-bold text-white">
                      Cover
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between gap-2 px-2.5 py-2 text-[11px]">
                  <span className="truncate text-[#5E524C]">
                    {m.caption_en ?? "Business Photo"}
                  </span>
                  <div className="flex items-center gap-1 shrink-0">
                    {!m.is_cover && (
                      <button
                        type="button"
                        onClick={() => handleSetCover(m.id)}
                        title="Set as cover"
                        className="rounded p-1 text-[#7A5B14] hover:bg-[#FFF3D6]"
                      >
                        <Star className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDeleteMedia(m.id)}
                      title="Delete photo"
                      className="rounded p-1 text-rose-700 hover:bg-rose-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
