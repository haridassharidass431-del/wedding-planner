"use client";

import { useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FolderKanban,
  Percent,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Store,
  Users,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDateTime } from "@/lib/utils/format";

type AdminTab =
  | "analytics"
  | "approvals"
  | "customers"
  | "bookings"
  | "categories"
  | "payments"
  | "commissions"
  | "reviews"
  | "audit"
  | "settings";

interface AdminVendorRow {
  id: string;
  business_name_en: string;
  category: string;
  district: string;
  approval_status: string;
  contact_email: string;
  starting_price_inr: number;
}

interface AdminCustomerRow {
  id: string;
  full_name: string | null;
  email: string | null;
  role: string;
  email_verified: boolean;
  mobile_verified: boolean;
  district: string | null;
}

interface AdminBookingRow {
  id: string;
  booking_reference: string;
  event_type: string;
  district: string;
  event_date: string;
  total_amount_inr: number;
  status: string;
}

interface AdminLogRow {
  id: number;
  actor_role: string | null;
  action: string;
  entity_type: string;
  created_at: string;
}

export function AdminDashboardClient({
  supabaseReady,
  authorized,
  roleLabel,
  initialVendors,
  initialCustomers,
  initialBookings,
  initialLogs,
  initialCommissionPct,
  initialLaunchDistrict,
}: {
  supabaseReady: boolean;
  authorized: boolean;
  roleLabel: string;
  initialVendors: AdminVendorRow[];
  initialCustomers: AdminCustomerRow[];
  initialBookings: AdminBookingRow[];
  initialLogs: AdminLogRow[];
  initialCommissionPct: number;
  initialLaunchDistrict: string;
}) {
  const { locale, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>("analytics");
  const [vendors, setVendors] = useState(initialVendors);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Category creation state
  const [catKind, setCatKind] = useState<"event" | "service">("event");
  const [catSlug, setCatSlug] = useState("");
  const [catNameEn, setCatNameEn] = useState("");
  const [catNameTa, setCatNameTa] = useState("");

  // Settings state
  const [commissionPct, setCommissionPct] = useState(String(initialCommissionPct));
  const [launchDistrict, setLaunchDistrict] = useState(initialLaunchDistrict);

  if (supabaseReady && !authorized) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-rose-700" />
        <h1 className="font-display mt-3 text-2xl font-bold text-rose-900">
          403 — Admin Access Required
        </h1>
        <p className="mt-2 text-xs text-rose-800">
          Admin privileges cannot be granted through public registration and require explicit server-side role verification.
        </p>
      </div>
    );
  }

  async function handleVendorDecision(
    vendorId: string,
    decision: "approved" | "rejected" | "suspended"
  ) {
    setFeedback(null);
    const res = await fetch(`/api/admin/vendors/${vendorId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to update vendor status.");
      return;
    }
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId ? { ...v, approval_status: decision } : v
      )
    );
    setFeedback(`Vendor marked as ${decision}.`);
  }

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        kind: catKind,
        slug: catSlug,
        nameEn: catNameEn,
        nameTa: catNameTa,
      }),
    });
    const data = await res.json();
    setFeedback(
      res.ok ? `Category "${catNameEn}" created.` : data.error ?? "Failed to create category."
    );
    if (res.ok) {
      setCatSlug("");
      setCatNameEn("");
      setCatNameTa("");
    }
  }

  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        defaultCommissionRatePct: Number(commissionPct) || 5,
        launchDistrict,
      }),
    });
    const data = await res.json();
    setFeedback(
      res.ok ? "Platform settings updated." : data.error ?? "Failed to update settings."
    );
  }

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "analytics", label: t.adminPortal.tabs.analytics, icon: BarChart3 },
    { id: "approvals", label: t.adminPortal.tabs.approvals, icon: Store },
    { id: "customers", label: t.adminPortal.tabs.customers, icon: Users },
    { id: "bookings", label: t.adminPortal.tabs.bookings, icon: CalendarCheck },
    { id: "categories", label: t.adminPortal.tabs.categories, icon: FolderKanban },
    { id: "payments", label: t.adminPortal.tabs.payments, icon: CreditCard },
    { id: "commissions", label: t.adminPortal.tabs.commissions, icon: Percent },
    { id: "reviews", label: t.adminPortal.tabs.reviews, icon: Award },
    { id: "audit", label: t.adminPortal.tabs.audit, icon: Activity },
    { id: "settings", label: t.adminPortal.tabs.settings, icon: Settings },
  ];

  const pendingVendorsCount = vendors.filter(
    (v) => v.approval_status === "pending"
  ).length;
  const totalGmvInr = initialBookings.reduce(
    (s, b) => s + b.total_amount_inr,
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7C1D26] px-3 py-1 text-[11px] font-semibold text-white">
          <ShieldCheck className="h-3.5 w-3.5 text-[#E9C46A]" />
          <span>HAVENTRA Governance • {roleLabel}</span>
        </span>
        <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-[#1B1615]">
          {t.adminPortal.title}
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-[#5F5551]">
          {t.adminPortal.subtitle}
        </p>
      </div>

      {!supabaseReady && (
        <div className="rounded-2xl border border-[#DFCDAE] bg-[#FFF8EB] p-4 text-xs text-[#6E490E]">
          <strong>Protected RBAC Preview:</strong> In production,{" "}
          <code>proxy.ts</code> and server-side RBAC restrict <code>/admin</code>{" "}
          strictly to verified <code>admin</code> and <code>staff</code> profiles.
        </div>
      )}

      {feedback && (
        <div className="rounded-xl border border-[#DFCDAE] bg-white px-4 py-3 text-xs text-[#1B1615]">
          {feedback}
        </div>
      )}

      <div className="flex flex-wrap gap-1.5 border-b border-[#E8DBC5] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#7C1D26] text-white"
                  : "bg-white border border-[#E8DBC5] text-[#3F3735] hover:border-[#C8922A]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === "analytics" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { label: "Total Customers", value: `${initialCustomers.length}` },
            { label: "Pending Vendor Approvals", value: `${pendingVendorsCount}` },
            { label: "Total Bookings", value: `${initialBookings.length}` },
            { label: "Gross Booking Volume", value: formatINR(totalGmvInr) },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-[#E8DBC5] bg-white p-4"
            >
              <p className="text-xs text-[#5F5551]">{stat.label}</p>
              <p className="mt-1.5 text-2xl font-bold text-[#7C1D26]">
                {stat.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {activeTab === "approvals" && (
        <div className="space-y-3">
          {vendors.length === 0 ? (
            <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6 text-xs text-[#5F5551]">
              No vendor applications in the queue yet.
            </div>
          ) : (
            vendors.map((v) => (
              <div
                key={v.id}
                className="rounded-2xl border border-[#E8DBC5] bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-sm font-bold text-[#1B1615]">
                    {v.business_name_en}
                  </p>
                  <p className="text-xs text-[#5F5551]">
                    {v.category} • {v.district} • {v.contact_email} •{" "}
                    {formatINR(v.starting_price_inr)}
                  </p>
                  <span className="mt-1 inline-block rounded-full bg-[#F5E6C4] px-2 py-0.5 text-[10px] font-bold uppercase text-[#6E490E]">
                    {v.approval_status}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleVendorDecision(v.id, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleVendorDecision(v.id, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "customers" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#1B1615]">
            Registered Users ({initialCustomers.length})
          </h2>
          {initialCustomers.length === 0 ? (
            <p className="text-xs text-[#5F5551]">No profiles loaded.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {initialCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl bg-[#FCF9F2] p-3"
                >
                  <div>
                    <p className="font-bold text-[#1B1615]">
                      {c.full_name || "Unnamed User"} ({c.role})
                    </p>
                    <p className="text-[#5F5551]">
                      {c.email} • {c.district ?? "thiruvarur"}
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold">
                    Email: {c.email_verified ? "✓" : "✗"} | Mobile:{" "}
                    {c.mobile_verified ? "✓" : "✗"}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "bookings" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-[#1B1615] mb-2">
            Platform Bookings ({initialBookings.length})
          </h2>
          {initialBookings.length === 0 ? (
            <p className="text-[#5F5551]">No bookings recorded yet.</p>
          ) : (
            initialBookings.map((b) => (
              <div
                key={b.id}
                className="flex items-center justify-between rounded-xl bg-[#FCF9F2] p-3"
              >
                <span>
                  <strong>{b.booking_reference}</strong> • {b.event_type} ({b.district})
                </span>
                <span className="font-bold text-[#7C1D26]">
                  {formatINR(b.total_amount_inr)} • {b.status}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "categories" && (
        <form
          onSubmit={handleAddCategory}
          className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-4 max-w-2xl"
        >
          <h2 className="text-sm font-bold text-[#1B1615]">
            Add Event or Service Category
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            <select
              value={catKind}
              onChange={(e) =>
                setCatKind(e.target.value === "service" ? "service" : "event")
              }
              className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
            >
              <option value="event">Event Category</option>
              <option value="service">Service Category</option>
            </select>
            <input
              type="text"
              required
              pattern="[a-z0-9-]+"
              value={catSlug}
              onChange={(e) => setCatSlug(e.target.value)}
              placeholder="slug (e.g. temple-festival)"
              className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              required
              value={catNameEn}
              onChange={(e) => setCatNameEn(e.target.value)}
              placeholder="English Name"
              className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
            />
            <input
              type="text"
              required
              value={catNameTa}
              onChange={(e) => setCatNameTa(e.target.value)}
              placeholder="Tamil Name (தமிழ்)"
              className="rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-xs sm:text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!authorized}
            className="rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            Save Category
          </button>
        </form>
      )}

      {activeTab === "payments" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 text-xs text-[#5F5551]">
          <h2 className="text-sm font-bold text-[#1B1615] mb-2">
            Payment & Webhook Verification Monitor
          </h2>
          <p>
            Server-side HMAC-SHA256 webhook verification runs at{" "}
            <code>POST /api/payments/webhook</code> using{" "}
            <code>PAYMENT_WEBHOOK_SECRET</code>.
          </p>
        </div>
      )}

      {activeTab === "commissions" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 text-xs text-[#5F5551]">
          <h2 className="text-sm font-bold text-[#1B1615] mb-2">
            Commission & Subscription Rules
          </h2>
          <p>
            Active default platform commission rate:{" "}
            <strong>{commissionPct}%</strong>. Configure this under Settings.
          </p>
        </div>
      )}

      {activeTab === "reviews" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 text-xs text-[#5F5551]">
          <h2 className="text-sm font-bold text-[#1B1615] mb-2">
            Reviews & Support Complaints Moderation
          </h2>
          <p>
            Customer reviews require a completed booking, and vendor replies are isolated via <code>guard_review_update_columns()</code>.
          </p>
        </div>
      )}

      {activeTab === "audit" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-[#1B1615] mb-2">
            Audit Logs (Asia/Kolkata)
          </h2>
          {initialLogs.length === 0 ? (
            <p className="text-[#5F5551]">No audit log entries recorded yet.</p>
          ) : (
            initialLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-[#FCF9F2] p-3"
              >
                <span>
                  <strong>{log.action}</strong> ({log.entity_type}) •{" "}
                  {log.actor_role ?? "system"}
                </span>
                <span className="text-[11px] text-[#8A7D77]">
                  {formatISTDateTime(log.created_at, locale)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-4 max-w-lg"
        >
          <h2 className="text-sm font-bold text-[#1B1615]">Platform Settings</h2>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Default Commission Rate (%)
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={50}
              value={commissionPct}
              onChange={(e) => setCommissionPct(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#3F3735]">
              Launch District Slug
            </label>
            <input
              type="text"
              value={launchDistrict}
              onChange={(e) => setLaunchDistrict(e.target.value)}
              className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={!authorized}
            className="rounded-xl bg-[#7C1D26] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
          >
            Save Platform Settings
          </button>
        </form>
      )}
    </div>
  );
}
