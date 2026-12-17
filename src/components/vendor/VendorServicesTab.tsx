"use client";

import Image from "next/image";
import { useState } from "react";
import {
  Check,
  ImagePlus,
  Package,
  Pencil,
  Plus,
  Power,
  Trash2,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { formatINR } from "@/lib/utils/format";
import type {
  ServicePackageItem,
  VendorMediaItem,
  VendorServiceItem,
} from "@/types/domain";

export function VendorServicesTab({
  vendorId,
  isAuthenticated,
  services,
  packages,
  mediaList,
  onServicesChange,
  onPackagesChange,
  onMediaAdded,
  onFeedback,
}: {
  vendorId: string | null;
  isAuthenticated: boolean;
  services: VendorServiceItem[];
  packages: ServicePackageItem[];
  mediaList: VendorMediaItem[];
  onServicesChange: (next: VendorServiceItem[]) => void;
  onPackagesChange: (next: ServicePackageItem[]) => void;
  onMediaAdded: (item: VendorMediaItem) => void;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();

  // Create Service form
  const [srvTitleEn, setSrvTitleEn] = useState("");
  const [srvTitleTa, setSrvTitleTa] = useState("");
  const [srvDescEn, setSrvDescEn] = useState("");
  const [srvPrice, setSrvPrice] = useState("25000");
  const [srvUnit, setSrvUnit] = useState<
    "per_event" | "per_day" | "per_plate" | "per_hour"
  >("per_event");

  // Edit Service state
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editSrvTitleEn, setEditSrvTitleEn] = useState("");
  const [editSrvDescEn, setEditSrvDescEn] = useState("");
  const [editSrvPrice, setEditSrvPrice] = useState("");

  // Create Package form
  const [pkgNameEn, setPkgNameEn] = useState("");
  const [pkgNameTa, setPkgNameTa] = useState("");
  const [pkgServiceId, setPkgServiceId] = useState("");
  const [pkgPrice, setPkgPrice] = useState("50000");
  const [pkgInclusions, setPkgInclusions] = useState("");

  // Edit Package state
  const [editingPkgId, setEditingPkgId] = useState<string | null>(null);
  const [editPkgNameEn, setEditPkgNameEn] = useState("");
  const [editPkgPrice, setEditPkgPrice] = useState("");
  const [editPkgInclusions, setEditPkgInclusions] = useState("");

  async function handleAddService(e: React.FormEvent) {
    e.preventDefault();
    onFeedback(null);
    const res = await fetch("/api/vendor/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        titleEn: srvTitleEn,
        titleTa: srvTitleTa || undefined,
        descriptionEn: srvDescEn || undefined,
        priceInr: Number(srvPrice) || 0,
        priceUnit: srvUnit,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to create service.");
      return;
    }
    onServicesChange([data.service, ...services]);
    setSrvTitleEn("");
    setSrvTitleTa("");
    setSrvDescEn("");
    onFeedback(
      locale === "ta" ? "புதிய சேவை சேர்க்கப்பட்டது." : "Service created."
    );
  }

  async function handleSaveServiceEdit(serviceId: string) {
    const newPrice = Number(editSrvPrice);
    if (Number.isNaN(newPrice) || newPrice < 0 || editSrvTitleEn.trim().length < 3) {
      onFeedback("Valid service name and INR price required.");
      return;
    }
    const res = await fetch("/api/vendor/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId,
        titleEn: editSrvTitleEn.trim(),
        descriptionEn: editSrvDescEn.trim() || null,
        priceInr: newPrice,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to update service.");
      return;
    }
    onServicesChange(services.map((s) => (s.id === serviceId ? data.service : s)));
    setEditingServiceId(null);
    onFeedback(locale === "ta" ? "சேவை புதுப்பிக்கப்பட்டது." : "Service updated.");
  }

  async function handleToggleServiceActive(srv: VendorServiceItem) {
    const res = await fetch("/api/vendor/services", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ serviceId: srv.id, isActive: !srv.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.service) {
      onServicesChange(services.map((s) => (s.id === srv.id ? data.service : s)));
      onFeedback(
        data.service.is_active ? "Service activated." : "Service deactivated."
      );
    }
  }

  async function handleDeleteService(id: string) {
    const res = await fetch(`/api/vendor/services?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onServicesChange(services.filter((s) => s.id !== id));
    }
  }

  async function handleAddPackage(e: React.FormEvent) {
    e.preventDefault();
    onFeedback(null);
    const inclusionsList = pkgInclusions
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/vendor/packages", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        serviceId: pkgServiceId || null,
        packageNameEn: pkgNameEn,
        packageNameTa: pkgNameTa || undefined,
        priceInr: Number(pkgPrice) || 0,
        inclusions: inclusionsList,
        isActive: true,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to create package.");
      return;
    }
    onPackagesChange([data.pkg, ...packages]);
    setPkgNameEn("");
    setPkgNameTa("");
    setPkgInclusions("");
    onFeedback(
      locale === "ta" ? "புதிய தொகுப்பு சேர்க்கப்பட்டது." : "Service package created."
    );
  }

  async function handleSavePackageEdit(pkgId: string) {
    const price = Number(editPkgPrice);
    if (Number.isNaN(price) || price < 0 || editPkgNameEn.trim().length < 3) {
      onFeedback("Valid package name and INR price required.");
      return;
    }
    const inclusions = editPkgInclusions
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await fetch("/api/vendor/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        packageId: pkgId,
        packageNameEn: editPkgNameEn.trim(),
        priceInr: price,
        inclusions,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Failed to update package.");
      return;
    }
    onPackagesChange(packages.map((p) => (p.id === pkgId ? data.pkg : p)));
    setEditingPkgId(null);
    onFeedback("Package updated.");
  }

  async function handleTogglePackageActive(pkg: ServicePackageItem) {
    const res = await fetch("/api/vendor/packages", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ packageId: pkg.id, isActive: !pkg.is_active }),
    });
    const data = await res.json();
    if (res.ok && data.pkg) {
      onPackagesChange(packages.map((p) => (p.id === pkg.id ? data.pkg : p)));
      onFeedback(
        data.pkg.is_active ? "Package activated." : "Package deactivated."
      );
    }
  }

  async function handleDeletePackage(id: string) {
    const res = await fetch(`/api/vendor/packages?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      onPackagesChange(packages.filter((p) => p.id !== id));
    }
  }

  async function handleServicePhotoUpload(file: File | undefined, caption: string) {
    if (!file) return;
    onFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase || !isAuthenticated) {
      onFeedback("Sign in with Supabase configured to upload service photos.");
      return;
    }
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const path = `${user.id}/${Date.now()}-${safeName}`;
    const { error } = await supabase.storage.from("vendor-media").upload(path, file);
    if (error) {
      onFeedback(error.message);
      return;
    }

    const { data: pub } = supabase.storage.from("vendor-media").getPublicUrl(path);
    const regRes = await fetch("/api/vendor/media", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mediaKind: "photo",
        storagePath: path,
        publicUrl: pub.publicUrl,
        captionEn: caption || "Service Photograph",
        isCover: false,
      }),
    });
    const regData = await regRes.json();
    if (regRes.ok && regData.media) {
      onMediaAdded(regData.media);
      onFeedback(
        locale === "ta"
          ? "சேவை புகைப்படம் பதிவேற்றப்பட்டது. நிர்வாக ஒப்புதலுக்குப் பிறகு தோன்றும்."
          : "Service photo uploaded for Admin moderation review."
      );
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Create Service */}
      <form
        onSubmit={handleAddService}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-1.5">
          <Plus className="h-4 w-4 text-[#8B1428]" />
          <span>
            {locale === "ta"
              ? "புதிய சேவை & விலை சேர்க்க"
              : "Create Event Service (INR)"}
          </span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={srvTitleEn}
            onChange={(e) => setSrvTitleEn(e.target.value)}
            placeholder={
              locale === "ta" ? "சேவை பெயர் (ஆங்கிலம்)" : "Service Name (English)"
            }
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={srvTitleTa}
            onChange={(e) => setSrvTitleTa(e.target.value)}
            placeholder={
              locale === "ta" ? "சேவை பெயர் (தமிழ்)" : "Service Name (Tamil - Optional)"
            }
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min={0}
            value={srvPrice}
            onChange={(e) => setSrvPrice(e.target.value)}
            placeholder="Price (INR)"
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <select
            value={srvUnit}
            onChange={(e) =>
              setSrvUnit(
                e.target.value as
                  | "per_event"
                  | "per_day"
                  | "per_plate"
                  | "per_hour"
              )
            }
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          >
            <option value="per_event">Per Event</option>
            <option value="per_day">Per Day</option>
            <option value="per_plate">Per Plate</option>
            <option value="per_hour">Per Hour</option>
          </select>
        </div>
        <textarea
          rows={2}
          value={srvDescEn}
          onChange={(e) => setSrvDescEn(e.target.value)}
          placeholder={
            locale === "ta"
              ? "சேவை விவரம் (உள்ளடக்கம், நேரம், வசதிகள்)..."
              : "Service description (what is included, hours, setup)..."
          }
          className="w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!vendorId}
          className="min-h-[44px] rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {locale === "ta" ? "சேவையைச் சேமி" : "Save Service"}
        </button>
      </form>

      {/* Existing Services List */}
      <div className="space-y-3">
        {services.map((srv) => (
          <div
            key={srv.id}
            className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-3"
          >
            {editingServiceId === srv.id ? (
              <div className="space-y-3">
                <div className="grid gap-3 sm:grid-cols-2">
                  <input
                    type="text"
                    value={editSrvTitleEn}
                    onChange={(e) => setEditSrvTitleEn(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                  />
                  <input
                    type="number"
                    min={0}
                    value={editSrvPrice}
                    onChange={(e) => setEditSrvPrice(e.target.value)}
                    className="min-h-[40px] rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={editSrvDescEn}
                  onChange={(e) => setEditSrvDescEn(e.target.value)}
                  className="w-full rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleSaveServiceEdit(srv.id)}
                    className="min-h-[38px] inline-flex items-center gap-1 rounded-lg bg-[#8B1428] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    <Check className="h-3.5 w-3.5" />
                    <span>{locale === "ta" ? "சேமி" : "Save Changes"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingServiceId(null)}
                    className="min-h-[38px] rounded-lg border border-[#C9A24A]/50 px-3.5 py-1.5 text-xs font-semibold text-[#5E524C]"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-[#29221E]">
                      {locale === "ta" && srv.title_ta ? srv.title_ta : srv.title_en}
                    </p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        srv.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-[#5E524C]"
                      }`}
                    >
                      {srv.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-[#8B1428]">
                    {formatINR(srv.price_inr)} • {srv.price_unit.replace("_", " ")}
                  </p>
                  {srv.description_en && (
                    <p className="mt-1 text-xs text-[#5E524C]">{srv.description_en}</p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingServiceId(srv.id);
                      setEditSrvTitleEn(srv.title_en);
                      setEditSrvDescEn(srv.description_en ?? "");
                      setEditSrvPrice(String(srv.price_inr));
                    }}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C9A24A]/50 px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    <span>{locale === "ta" ? "திருத்து" : "Edit"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleServiceActive(srv)}
                    className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C9A24A]/50 px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                  >
                    <Power className="h-3.5 w-3.5" />
                    <span>{srv.is_active ? "Deactivate" : "Activate"}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(srv.id)}
                    className="rounded-lg p-2 text-[#8A7D77] hover:bg-rose-50 hover:text-rose-700"
                    aria-label="Delete service"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* 2. Create Service Package */}
      <form
        onSubmit={handleAddPackage}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
      >
        <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-1.5">
          <Package className="h-4 w-4 text-[#8B1428]" />
          <span>
            {locale === "ta"
              ? "சேவை தொகுப்பு (Package) உருவாக்குக"
              : "Add Named Service Package (with Inclusions)"}
          </span>
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={pkgNameEn}
            onChange={(e) => setPkgNameEn(e.target.value)}
            placeholder="Package Name (e.g. Royal Wedding Combo)"
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={pkgNameTa}
            onChange={(e) => setPkgNameTa(e.target.value)}
            placeholder="Package Name (Tamil - Optional)"
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <input
            type="number"
            required
            min={0}
            value={pkgPrice}
            onChange={(e) => setPkgPrice(e.target.value)}
            placeholder="Package Price (INR)"
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <select
            value={pkgServiceId}
            onChange={(e) => setPkgServiceId(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          >
            <option value="">Link to Service (Optional)</option>
            {services.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title_en}
              </option>
            ))}
          </select>
        </div>
        <textarea
          rows={2}
          value={pkgInclusions}
          onChange={(e) => setPkgInclusions(e.target.value)}
          placeholder="Comma-separated inclusions (e.g. AC Hall, Dining for 300, Stage Lighting)"
          className="w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
        />
        <button
          type="submit"
          disabled={!vendorId}
          className="min-h-[44px] rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white disabled:opacity-50"
        >
          {locale === "ta" ? "தொகுப்பைச் சேமி" : "Create Package"}
        </button>
      </form>

      {/* Existing Packages List */}
      {packages.length > 0 && (
        <div className="space-y-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-3"
            >
              {editingPkgId === pkg.id ? (
                <div className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={editPkgNameEn}
                      onChange={(e) => setEditPkgNameEn(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                    />
                    <input
                      type="number"
                      min={0}
                      value={editPkgPrice}
                      onChange={(e) => setEditPkgPrice(e.target.value)}
                      className="min-h-[40px] rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-sm"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={editPkgInclusions}
                    onChange={(e) => setEditPkgInclusions(e.target.value)}
                    className="w-full rounded-lg border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSavePackageEdit(pkg.id)}
                      className="min-h-[38px] rounded-lg bg-[#8B1428] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      Save
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingPkgId(null)}
                      className="min-h-[38px] rounded-lg border border-[#C9A24A]/50 px-3.5 py-1.5 text-xs font-semibold text-[#5E524C]"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-bold text-[#29221E]">
                        {locale === "ta" && pkg.package_name_ta
                          ? pkg.package_name_ta
                          : pkg.package_name_en}
                      </p>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                          pkg.is_active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-[#5E524C]"
                        }`}
                      >
                        {pkg.is_active ? "Active" : "Inactive"}
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-[#8B1428]">
                      {formatINR(pkg.price_inr)}
                    </p>
                    {pkg.inclusions.length > 0 && (
                      <p className="mt-1 text-xs text-[#5E524C]">
                        {pkg.inclusions.join(" • ")}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingPkgId(pkg.id);
                        setEditPkgNameEn(pkg.package_name_en);
                        setEditPkgPrice(String(pkg.price_inr));
                        setEditPkgInclusions(pkg.inclusions.join(", "));
                      }}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C9A24A]/50 px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTogglePackageActive(pkg)}
                      className="min-h-[36px] inline-flex items-center gap-1 rounded-lg border border-[#C9A24A]/50 px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                    >
                      <Power className="h-3.5 w-3.5" />
                      <span>{pkg.is_active ? "Deactivate" : "Activate"}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeletePackage(pkg.id)}
                      className="rounded-lg p-2 text-[#8A7D77] hover:bg-rose-50 hover:text-rose-700"
                      aria-label="Delete package"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* 3. Service Showcase Photos */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
        <h3 className="text-sm font-bold text-[#29221E] flex items-center gap-1.5">
          <ImagePlus className="h-4 w-4 text-[#8B1428]" />
          <span>
            {locale === "ta"
              ? "சேவை & தொகுப்பு புகைப்படங்களைப் பதிவேற்றுக"
              : "Upload Service & Setup Photographs"}
          </span>
        </h3>
        <label className="min-h-[52px] flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#C9A24A] bg-[#FFF8EC] p-3 text-xs font-semibold text-[#7A5B14]">
          <ImagePlus className="h-4 w-4" />
          <span>
            {locale === "ta"
              ? "சேவை புகைப்படம் பதிவேற்றுக (JPG, PNG, WEBP)"
              : "Upload Service Photo (JPG, PNG, WEBP)"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={(e) =>
              handleServicePhotoUpload(
                e.target.files?.[0],
                srvTitleEn || pkgNameEn || "Service Showcase Photo"
              )
            }
          />
        </label>

        {mediaList.length > 0 && (
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 pt-2">
            {mediaList.slice(0, 8).map((m) => (
              <div
                key={m.id}
                className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[#EAD9BF] bg-[#EFE5D5]"
              >
                {m.public_url && (
                  <Image
                    src={m.public_url}
                    alt={m.caption_en ?? "Service photo"}
                    fill
                    sizes="180px"
                    className="object-cover"
                  />
                )}
                <span className="absolute left-1.5 top-1.5 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-bold uppercase text-white">
                  {m.moderation_status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
