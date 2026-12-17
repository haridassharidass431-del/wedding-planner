"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Activity,
  Award,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  FolderKanban,
  KeyRound,
  Percent,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  XCircle,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDateTime } from "@/lib/utils/format";
import type {
  AdminCustomerFullRow,
  AdminLogRow,
  AdminVendorFullRow,
} from "@/app/admin/page";
import type {
  SupportTicketItem,
  VendorMediaItem,
  VendorVerificationItem,
} from "@/types/domain";
import {
  AdminFinancePanel,
  type AdminCommissionRow,
  type AdminPaymentRow,
  type AdminRefundRow,
  type AdminSubscriptionRow,
  type AdminTransactionRow,
} from "./AdminFinancePanel";
import {
  AdminBookingsPanel,
  AdminCategoriesAndLocationsPanel,
  AdminContentModerationPanel,
  type AdminBookingFullRow,
  type AdminCategoryRow,
  type AdminLocationRow,
  type AdminReviewFullRow,
} from "./AdminGovernancePanels";
import { AdminReportsPanel } from "./AdminReportsPanel";

type AdminTab =
  | "analytics"
  | "approvals"
  | "photos"
  | "customers"
  | "bookings"
  | "categories"
  | "finance"
  | "reports"
  | "staff"
  | "audit"
  | "settings";

const VALID_TABS: AdminTab[] = [
  "analytics",
  "approvals",
  "photos",
  "customers",
  "bookings",
  "categories",
  "finance",
  "reports",
  "staff",
  "audit",
  "settings",
];

export function AdminDashboardClient({
  authorized,
  roleLabel,
  initialVendors,
  initialVerifications,
  initialCustomers,
  initialBookings,
  initialLogs,
  initialTickets,
  initialMediaQueue,
  initialReviews,
  initialEventCategories,
  initialServiceCategories,
  initialLocations,
  initialPayments,
  initialTransactions,
  initialRefunds,
  initialCommissions,
  initialSubscriptions,
  initialCommissionPct,
  initialLaunchDistrict,
}: {
  authorized: boolean;
  roleLabel: string;
  initialVendors: AdminVendorFullRow[];
  initialVerifications: VendorVerificationItem[];
  initialCustomers: AdminCustomerFullRow[];
  initialBookings: AdminBookingFullRow[];
  initialLogs: AdminLogRow[];
  initialTickets: SupportTicketItem[];
  initialMediaQueue: VendorMediaItem[];
  initialReviews: AdminReviewFullRow[];
  initialEventCategories: AdminCategoryRow[];
  initialServiceCategories: AdminCategoryRow[];
  initialLocations: AdminLocationRow[];
  initialPayments: AdminPaymentRow[];
  initialTransactions: AdminTransactionRow[];
  initialRefunds: AdminRefundRow[];
  initialCommissions: AdminCommissionRow[];
  initialSubscriptions: AdminSubscriptionRow[];
  initialCommissionPct: number;
  initialLaunchDistrict: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { locale, t } = useLanguage();

  const tabParam = searchParams.get("tab") as AdminTab | null;
  const activeTab: AdminTab =
    tabParam && VALID_TABS.includes(tabParam) ? tabParam : "analytics";

  const [vendors, setVendors] = useState(initialVendors);
  const [verifications, setVerifications] = useState(initialVerifications);
  const [customers, setCustomers] = useState(initialCustomers);
  const [tickets, setTickets] = useState(initialTickets);
  const [mediaQueue, setMediaQueue] = useState(initialMediaQueue);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [vendorSearch, setVendorSearch] = useState("");
  const [vendorNotesMap, setVendorNotesMap] = useState<Record<string, string>>({});
  const [customerSearch, setCustomerSearch] = useState("");

  const [staffUserId, setStaffUserId] = useState("");
  const [permApproveVendors, setPermApproveVendors] = useState(true);
  const [permManageCustomers, setPermManageCustomers] = useState(false);
  const [permManageBookings, setPermManageBookings] = useState(true);
  const [permViewLogs, setPermViewLogs] = useState(false);

  const [ticketReplyMap, setTicketReplyMap] = useState<Record<string, string>>({});

  const [commissionPct, setCommissionPct] = useState(String(initialCommissionPct));
  const [launchDistrict, setLaunchDistrict] = useState(initialLaunchDistrict);

  function selectTab(tab: AdminTab) {
    router.replace(`/admin?tab=${tab}`, { scroll: false });
  }

  const customerMap = useMemo(() => {
    const map: Record<string, { full_name: string | null; email: string | null }> =
      {};
    for (const c of customers) {
      map[c.id] = { full_name: c.full_name, email: c.email };
    }
    return map;
  }, [customers]);

  const vendorMap = useMemo(() => {
    const map: Record<
      string,
      { business_name_en: string; category: string; district: string }
    > = {};
    for (const v of vendors) {
      map[v.id] = {
        business_name_en: v.business_name_en,
        category: v.category,
        district: v.district,
      };
    }
    return map;
  }, [vendors]);

  const vendorNameMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const v of vendors) map[v.id] = v.business_name_en;
    return map;
  }, [vendors]);

  const verificationsByVendor = useMemo(() => {
    const map: Record<string, VendorVerificationItem[]> = {};
    for (const doc of verifications) {
      if (!map[doc.vendor_id]) map[doc.vendor_id] = [];
      map[doc.vendor_id].push(doc);
    }
    return map;
  }, [verifications]);

  if (!authorized) {
    return (
      <div className="rounded-3xl border border-rose-200 bg-rose-50 p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#8B1428]" />
        <h1 className="font-display mt-3 text-2xl font-bold text-[#29221E]">
          403 — Admin Access Required
        </h1>
        <p className="mt-2 text-xs text-[#5E524C]">
          Admin privileges cannot be granted through public registration and require explicit server-side role verification.
        </p>
        <Link
          href="/admin/login"
          className="mt-4 inline-flex min-h-[42px] items-center rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white"
        >
          Go to Admin Login
        </Link>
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
      body: JSON.stringify({
        decision,
        notes: vendorNotesMap[vendorId]?.trim() || undefined,
      }),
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
    setFeedback(`Vendor marked as ${decision} and recorded in audit log.`);
  }

  async function handleToggleFeatured(vendorId: string, nextFeatured: boolean) {
    setFeedback(null);
    const res = await fetch(`/api/admin/vendors/${vendorId}/approve`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isFeatured: nextFeatured }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to toggle featured flag.");
      return;
    }
    setVendors((prev) =>
      prev.map((v) =>
        v.id === vendorId ? { ...v, is_featured: nextFeatured } : v
      )
    );
    setFeedback(nextFeatured ? "Vendor featured on homepage." : "Removed from featured.");
  }

  async function handleOpenSignedDocument(docId: string) {
    setFeedback(null);
    const res = await fetch(`/api/admin/documents/${docId}`);
    const data = await res.json();
    if (!res.ok || !data.signedUrl) {
      setFeedback(data.error ?? "Unable to open private KYC document.");
      return;
    }
    window.open(data.signedUrl, "_blank", "noopener,noreferrer");
  }

  async function handleModerateDocument(
    docId: string,
    verificationStatus: "verified" | "rejected"
  ) {
    setFeedback(null);
    const res = await fetch(`/api/admin/documents/${docId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verificationStatus }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to update document status.");
      return;
    }
    setVerifications((prev) =>
      prev.map((d) => (d.id === docId ? { ...d, verification_status: verificationStatus } : d))
    );
    setFeedback(`Verification document marked ${verificationStatus}.`);
  }

  async function handleMediaDecision(
    mediaId: string,
    decision: "approved" | "rejected"
  ) {
    setFeedback(null);
    const res = await fetch(`/api/admin/media/${mediaId}/moderate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ decision }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to moderate image.");
      return;
    }
    setMediaQueue((prev) =>
      prev.map((m) =>
        m.id === mediaId ? { ...m, moderation_status: decision } : m
      )
    );
    setFeedback(`Photo marked as ${decision}.`);
  }

  async function handleToggleUserStatus(userId: string, nextActive: boolean) {
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, isActive: nextActive }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Unable to update user status.");
      return;
    }
    setCustomers((prev) =>
      prev.map((c) => (c.id === userId ? { ...c, is_active: nextActive } : c))
    );
    setFeedback("Account status updated.");
  }

  async function handleSaveStaffPermissions(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/staff", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        staffUserId,
        canApproveVendors: permApproveVendors,
        canManageCustomers: permManageCustomers,
        canManageBookings: permManageBookings,
        canViewActivityLogs: permViewLogs,
        canManageStaff: false,
      }),
    });
    const data = await res.json();
    setFeedback(
      res.ok ? "Staff permissions updated." : data.error ?? "Failed to update staff."
    );
  }

  async function handleResolveTicket(ticketId: string) {
    const adminResponse = ticketReplyMap[ticketId]?.trim();
    if (!adminResponse) return;
    const res = await fetch("/api/admin/tickets", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ticketId, status: "resolved", adminResponse }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error ?? "Failed to respond to ticket.");
      return;
    }
    setTickets((prev) =>
      prev.map((tk) =>
        tk.id === ticketId
          ? { ...tk, status: "resolved", admin_response: adminResponse }
          : tk
      )
    );
    setFeedback("Support ticket resolved.");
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
      res.ok
        ? "Platform settings updated."
        : data.error ?? "Failed to update settings."
    );
  }

  // Exact Dashboard KPI Calculations
  const customerAccounts = customers.filter((c) => c.role === "customer");
  const pendingVendorsCount = vendors.filter(
    (v) => v.approval_status === "pending"
  ).length;
  const activeVendorsCount = vendors.filter(
    (v) => v.approval_status === "approved"
  ).length;
  const pendingBookingsCount = initialBookings.filter(
    (b) => b.status === "pending"
  ).length;
  const completedBookingsCount = initialBookings.filter(
    (b) => b.status === "completed"
  ).length;
  const pendingPhotosCount = mediaQueue.filter(
    (m) => m.moderation_status === "pending"
  ).length;

  // Strictly webhook-verified captured payments
  const verifiedRevenueInr = initialPayments
    .filter((p) => p.verified_via_webhook && p.status === "captured")
    .reduce((sum, p) => sum + p.amount_inr, 0);
  const totalCommissionInr = initialCommissions.reduce(
    (sum, c) => sum + c.commission_amount_inr,
    0
  );

  const visibleVendors = vendors.filter((v) => {
    const q = vendorSearch.trim().toLowerCase();
    if (!q) return true;
    return `${v.business_name_en} ${v.district} ${v.category} ${v.approval_status}`
      .toLowerCase()
      .includes(q);
  });

  const visibleCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return true;
    return `${c.full_name ?? ""} ${c.email ?? ""} ${c.district ?? ""} ${c.role}`
      .toLowerCase()
      .includes(q);
  });

  const tabs: {
    id: AdminTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "analytics", label: t.adminPortal.tabs.analytics, icon: BarChart3 },
    {
      id: "approvals",
      label: `${t.adminPortal.tabs.approvals}${
        pendingVendorsCount > 0 ? ` (${pendingVendorsCount})` : ""
      }`,
      icon: Store,
    },
    { id: "bookings", label: t.adminPortal.tabs.bookings, icon: CalendarCheck },
    { id: "customers", label: t.adminPortal.tabs.customers, icon: Users },
    { id: "categories", label: t.adminPortal.tabs.categories, icon: FolderKanban },
    {
      id: "photos",
      label: `Content${
        pendingPhotosCount > 0 ? ` (${pendingPhotosCount})` : ""
      }`,
      icon: Award,
    },
    { id: "finance", label: "Finance", icon: Percent },
    { id: "reports", label: "Reports", icon: TrendingUp },
    { id: "staff", label: "Staff RBAC", icon: KeyRound },
    { id: "audit", label: t.adminPortal.tabs.audit, icon: Activity },
    { id: "settings", label: t.adminPortal.tabs.settings, icon: Settings },
  ];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C9A24A]/50 bg-white/10 px-3 py-1 text-[11px] font-semibold text-[#FFF8EC]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#C9A24A]" />
          <span>HAVENTRA Governance • {roleLabel}</span>
        </span>
        <h1 className="font-display mt-2 text-2xl sm:text-3xl font-bold text-white">
          {t.adminPortal.title}
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-[#FFF8EC]/85">
          {t.adminPortal.subtitle}
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-4 py-3 text-xs font-medium text-[#29221E]">
          {feedback}
        </div>
      )}

      {/* Horizontal Admin Tab Strip */}
      <div className="flex flex-wrap gap-1.5 border-b border-[#C9A24A]/35 pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab.id)}
              className={`min-h-[40px] inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
                active
                  ? "bg-[#8B1428] text-white"
                  : "bg-white border border-[#C9A24A]/35 text-[#29221E] hover:border-[#8B1428]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 2. ADMIN DASHBOARD OVERVIEW */}
      {activeTab === "analytics" && (
        <div className="space-y-6">
          <div className="grid gap-3 grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Customers",
                value: `${customerAccounts.length}`,
                sub: `${customers.length} total accounts`,
                tab: "customers" as AdminTab,
              },
              {
                label: "Total Vendors",
                value: `${vendors.length}`,
                sub: `${activeVendorsCount} active • ${pendingVendorsCount} pending`,
                tab: "approvals" as AdminTab,
              },
              {
                label: "Pending Vendor Approvals",
                value: `${pendingVendorsCount}`,
                sub: `${pendingPhotosCount} photos awaiting review`,
                tab: "approvals" as AdminTab,
              },
              {
                label: "Active Vendors",
                value: `${activeVendorsCount}`,
                sub: `${vendors.filter((v) => v.is_featured).length} featured`,
                tab: "approvals" as AdminTab,
              },
              {
                label: "Total Bookings",
                value: `${initialBookings.length}`,
                sub: "All event requests",
                tab: "bookings" as AdminTab,
              },
              {
                label: "Pending Enquiries",
                value: `${pendingBookingsCount}`,
                sub: "Awaiting vendor reply",
                tab: "bookings" as AdminTab,
              },
              {
                label: "Completed Bookings",
                value: `${completedBookingsCount}`,
                sub: "Fulfilled celebrations",
                tab: "bookings" as AdminTab,
              },
              {
                label: "Verified Revenue / Comm.",
                value: formatINR(verifiedRevenueInr),
                sub: `Commission: ${formatINR(totalCommissionInr)}`,
                tab: "finance" as AdminTab,
              },
            ].map((stat) => (
              <button
                key={stat.label}
                type="button"
                onClick={() => selectTab(stat.tab)}
                className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 text-left transition hover:border-[#8B1428]"
              >
                <p className="text-xs font-medium text-[#5E524C]">{stat.label}</p>
                <p className="mt-1.5 text-2xl font-bold text-[#8B1428]">
                  {stat.value}
                </p>
                <p className="mt-1 text-[11px] text-[#5E524C] truncate">
                  {stat.sub}
                </p>
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#29221E]">
                  Pending Vendor Applications ({pendingVendorsCount})
                </h2>
                <button
                  type="button"
                  onClick={() => selectTab("approvals")}
                  className="font-semibold text-[#8B1428] hover:underline"
                >
                  Review Queue →
                </button>
              </div>
              {vendors.filter((v) => v.approval_status === "pending").length ===
              0 ? (
                <p className="text-[#5E524C]">
                  No pending vendor applications right now.
                </p>
              ) : (
                vendors
                  .filter((v) => v.approval_status === "pending")
                  .slice(0, 4)
                  .map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-xl bg-[#FFF8EC] p-3"
                    >
                      <div>
                        <p className="font-bold text-[#29221E]">
                          {v.business_name_en}
                        </p>
                        <p className="text-[#5E524C]">
                          {v.category} • {v.district}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => selectTab("approvals")}
                        className="rounded-lg bg-[#8B1428] px-3 py-1 font-semibold text-white"
                      >
                        Inspect
                      </button>
                    </div>
                  ))
              )}
            </div>

            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#29221E]">
                  Recent Admin Audit Activity
                </h2>
                <button
                  type="button"
                  onClick={() => selectTab("audit")}
                  className="font-semibold text-[#8B1428] hover:underline"
                >
                  Full Log →
                </button>
              </div>
              {initialLogs.length === 0 ? (
                <p className="text-[#5E524C]">No audit events logged yet.</p>
              ) : (
                initialLogs.slice(0, 4).map((l) => (
                  <div
                    key={l.id}
                    className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
                  >
                    <span>
                      <strong>{l.action}</strong> ({l.entity_type})
                    </span>
                    <span className="text-[#5E524C]">
                      {formatISTDateTime(l.created_at, locale)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* 3. VENDOR MANAGEMENT */}
      {activeTab === "approvals" && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <input
              type="text"
              value={vendorSearch}
              onChange={(e) => setVendorSearch(e.target.value)}
              placeholder="Filter vendors by name, district, category, or status..."
              className="min-h-[42px] w-full sm:max-w-md rounded-xl border border-[#C9A24A]/50 bg-white px-3.5 text-xs"
            />
            <span className="text-xs text-[#5E524C]">
              Showing {visibleVendors.length} vendor(s)
            </span>
          </div>

          {visibleVendors.length === 0 ? (
            <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-6 text-xs text-[#5E524C]">
              No vendor applications match your filter.
            </div>
          ) : (
            visibleVendors.map((v) => {
              const vendorDocs = verificationsByVendor[v.id] ?? [];
              const vendorPhotos = mediaQueue.filter((m) => m.vendor_id === v.id);
              return (
                <div
                  key={v.id}
                  className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-[#29221E]">
                          {v.business_name_en}
                        </h3>
                        <span className="rounded-full bg-[#FFF3D6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                          {v.approval_status}
                        </span>
                        {v.is_featured && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#8B1428] px-2.5 py-0.5 text-[10px] font-bold text-[#C9A24A]">
                            <Sparkles className="h-3 w-3" /> Featured
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#5E524C]">
                        {v.category} • {v.town_city ? `${v.town_city}, ` : ""}
                        {v.district} • Starting {formatINR(v.starting_price_inr)}
                        {v.capacity_seating ? ` • ${v.capacity_seating} seats` : ""}
                      </p>
                      <p className="text-xs text-[#5E524C]">
                        <strong>Contact:</strong> {v.contact_email} •{" "}
                        {v.contact_mobile ?? "No mobile"} •{" "}
                        <strong>Address:</strong> {v.address ?? "—"}
                      </p>
                      {v.description_en && (
                        <p className="text-xs text-[#29221E] pt-1">
                          {v.description_en}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2 shrink-0">
                      {v.approval_status !== "approved" ? (
                        <button
                          type="button"
                          onClick={() => handleVendorDecision(v.id, "approved")}
                          className="min-h-[38px] inline-flex items-center gap-1 rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />{" "}
                          {v.approval_status === "suspended" ? "Reactivate" : "Approve"}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleFeatured(v.id, !v.is_featured)
                          }
                          className="min-h-[38px] inline-flex items-center gap-1 rounded-lg border border-[#C9A24A] bg-[#FFF8EC] px-3 py-1.5 text-xs font-semibold text-[#7A5B14]"
                        >
                          <Sparkles className="h-3.5 w-3.5" />{" "}
                          {v.is_featured ? "Unfeature" : "Feature"}
                        </button>
                      )}

                      {v.approval_status !== "rejected" && (
                        <button
                          type="button"
                          onClick={() => handleVendorDecision(v.id, "rejected")}
                          className="min-h-[38px] inline-flex items-center gap-1 rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-semibold text-white"
                        >
                          <XCircle className="h-3.5 w-3.5" /> Reject
                        </button>
                      )}

                      {v.approval_status !== "suspended" && (
                        <button
                          type="button"
                          onClick={() => handleVendorDecision(v.id, "suspended")}
                          className="min-h-[38px] rounded-lg border border-[#C9A24A]/50 bg-white px-3 py-1.5 text-xs font-semibold text-[#29221E]"
                        >
                          Suspend
                        </button>
                      )}
                    </div>
                  </div>

                  {/* KYC Documents & Uploaded Photos Summary */}
                  {(vendorDocs.length > 0 || vendorPhotos.length > 0) && (
                    <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] p-3 text-xs">
                      <div className="space-y-1.5">
                        <p className="font-bold text-[#29221E]">
                          Verification Documents ({vendorDocs.length})
                        </p>
                        {vendorDocs.length === 0 ? (
                          <p className="text-[#5E524C]">None uploaded yet.</p>
                        ) : (
                          vendorDocs.map((doc) => (
                            <div
                              key={doc.id}
                              className="flex items-center justify-between gap-2 rounded-lg bg-white px-2.5 py-1.5"
                            >
                              <span className="inline-flex items-center gap-1 font-semibold">
                                <FileCheck2 className="h-3.5 w-3.5 text-[#8B1428]" />
                                {doc.document_type} ({doc.verification_status})
                              </span>
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => handleOpenSignedDocument(doc.id)}
                                  className="inline-flex items-center gap-1 text-[#8B1428] font-semibold hover:underline"
                                >
                                  View <ExternalLink className="h-3 w-3" />
                                </button>
                                {doc.verification_status === "pending" && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleModerateDocument(doc.id, "verified")
                                      }
                                      className="rounded bg-emerald-700 px-1.5 py-0.5 text-[10px] font-bold text-white"
                                    >
                                      ✓
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleModerateDocument(doc.id, "rejected")
                                      }
                                      className="rounded bg-rose-700 px-1.5 py-0.5 text-[10px] font-bold text-white"
                                    >
                                      ✗
                                    </button>
                                  </>
                                )}
                              </div>
                            </div>
                          ))
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <p className="font-bold text-[#29221E]">
                          Uploaded Business Photos ({vendorPhotos.length})
                        </p>
                        <p className="text-[#5E524C]">
                          Approved:{" "}
                          {
                            vendorPhotos.filter(
                              (p) => p.moderation_status === "approved"
                            ).length
                          }{" "}
                          • Pending:{" "}
                          {
                            vendorPhotos.filter(
                              (p) => p.moderation_status === "pending"
                            ).length
                          }
                        </p>
                        <button
                          type="button"
                          onClick={() => selectTab("photos")}
                          className="font-semibold text-[#8B1428] hover:underline"
                        >
                          Open Photo & Content Review →
                        </button>
                      </div>
                    </div>
                  )}

                  <input
                    type="text"
                    value={vendorNotesMap[v.id] ?? ""}
                    onChange={(e) =>
                      setVendorNotesMap((prev) => ({
                        ...prev,
                        [v.id]: e.target.value,
                      }))
                    }
                    placeholder="Optional admin decision note / audit remark..."
                    className="min-h-[38px] w-full rounded-xl border border-[#C9A24A]/45 bg-[#FFF8EC] px-3 text-xs"
                  />
                </div>
              );
            })
          )}
        </div>
      )}

      {/* 4. CUSTOMER & SUPPORT MANAGEMENT */}
      {activeTab === "customers" && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-bold text-[#29221E]">
                Customer & User Accounts ({visibleCustomers.length})
              </h2>
              <input
                type="text"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search name, email, role, or district..."
                className="min-h-[40px] w-full sm:max-w-xs rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 text-xs"
              />
            </div>
            <div className="space-y-2 text-xs">
              {visibleCustomers.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
                >
                  <div>
                    <p className="font-bold text-[#29221E]">
                      {c.full_name || "Unnamed User"}{" "}
                      <span className="rounded bg-[#FFF3D6] px-1.5 py-0.5 text-[10px] uppercase text-[#7A5B14]">
                        {c.role}
                      </span>
                    </p>
                    <p className="text-[#5E524C]">
                      {c.email} • {c.mobile_number ?? "No mobile"} •{" "}
                      {c.district ?? "thiruvarur"}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span>
                      Gmail: {c.email_verified ? "✓" : "✗"} | Mobile:{" "}
                      {c.mobile_verified ? "✓" : "✗"} |{" "}
                      <strong>{c.is_active ? "Active" : "Suspended"}</strong>
                    </span>
                    {c.role !== "admin" && (
                      <button
                        type="button"
                        onClick={() => handleToggleUserStatus(c.id, !c.is_active)}
                        className="min-h-[34px] rounded-lg border border-[#C9A24A]/50 bg-white px-3 py-1 font-semibold text-[#29221E] hover:border-[#8B1428]"
                      >
                        {c.is_active ? "Suspend" : "Activate"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Customer Reports & Support Tickets */}
          <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#29221E]">
              Customer & Partner Support Requests ({tickets.length})
            </h2>
            {tickets.length === 0 ? (
              <p className="text-xs text-[#5E524C]">No open support tickets.</p>
            ) : (
              tickets.map((tk) => (
                <div
                  key={tk.id}
                  className="rounded-xl border border-[#EAD9BF] bg-[#FFF8EC] p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong>
                      {tk.subject} ({tk.role_context})
                    </strong>
                    <span className="rounded bg-[#FFF3D6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                      {tk.status}
                    </span>
                  </div>
                  <p className="text-[#5E524C]">{tk.message}</p>
                  {tk.admin_response ? (
                    <p className="rounded bg-white p-2">
                      <strong>Resolved:</strong> {tk.admin_response}
                    </p>
                  ) : (
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={ticketReplyMap[tk.id] ?? ""}
                        onChange={(e) =>
                          setTicketReplyMap((prev) => ({
                            ...prev,
                            [tk.id]: e.target.value,
                          }))
                        }
                        placeholder="Write resolution response..."
                        className="flex-1 rounded-lg border border-[#C9A24A]/50 bg-white px-2.5 py-1.5"
                      />
                      <button
                        type="button"
                        onClick={() => handleResolveTicket(tk.id)}
                        className="rounded-lg bg-[#8B1428] px-3 py-1.5 font-semibold text-white"
                      >
                        Resolve
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 5. BOOKING MANAGEMENT */}
      {activeTab === "bookings" && (
        <AdminBookingsPanel
          bookings={initialBookings}
          customerMap={customerMap}
          vendorMap={vendorMap}
          onFeedback={setFeedback}
        />
      )}

      {/* 6. CATEGORIES & LOCATIONS */}
      {activeTab === "categories" && (
        <AdminCategoriesAndLocationsPanel
          eventCategories={initialEventCategories}
          serviceCategories={initialServiceCategories}
          locations={initialLocations}
          onFeedback={setFeedback}
        />
      )}

      {/* 7. REVIEWS, PHOTOS & HOMEPAGE CONTENT */}
      {activeTab === "photos" && (
        <AdminContentModerationPanel
          mediaQueue={mediaQueue}
          reviews={initialReviews}
          tickets={tickets}
          vendorNameMap={vendorNameMap}
          onMediaDecision={handleMediaDecision}
          ticketReplyMap={ticketReplyMap}
          onTicketReplyChange={(id, val) =>
            setTicketReplyMap((prev) => ({ ...prev, [id]: val }))
          }
          onResolveTicket={handleResolveTicket}
          onFeedback={setFeedback}
        />
      )}

      {/* 8. FINANCIAL MANAGEMENT */}
      {activeTab === "finance" && (
        <AdminFinancePanel
          commissionPct={initialCommissionPct}
          payments={initialPayments}
          transactions={initialTransactions}
          refunds={initialRefunds}
          commissions={initialCommissions}
          subscriptions={initialSubscriptions}
          vendorNameMap={vendorNameMap}
          onFeedback={setFeedback}
        />
      )}

      {/* 9. REPORTS */}
      {activeTab === "reports" && (
        <AdminReportsPanel
          profiles={customers}
          vendors={vendors}
          bookings={initialBookings}
          payments={initialPayments}
        />
      )}

      {/* STAFF RBAC */}
      {activeTab === "staff" && (
        <form
          onSubmit={handleSaveStaffPermissions}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4 max-w-xl"
        >
          <h2 className="text-sm font-bold text-[#29221E]">
            Assign Granular Staff Permissions
          </h2>
          <input
            type="text"
            required
            value={staffUserId}
            onChange={(e) => setStaffUserId(e.target.value)}
            placeholder="Staff User UUID"
            className="min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-xs font-mono"
          />
          <div className="grid gap-2 sm:grid-cols-2 text-xs">
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={permApproveVendors}
                onChange={(e) => setPermApproveVendors(e.target.checked)}
              />
              <span>can_approve_vendors</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={permManageCustomers}
                onChange={(e) => setPermManageCustomers(e.target.checked)}
              />
              <span>can_manage_customers</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={permManageBookings}
                onChange={(e) => setPermManageBookings(e.target.checked)}
              />
              <span>can_manage_bookings</span>
            </label>
            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={permViewLogs}
                onChange={(e) => setPermViewLogs(e.target.checked)}
              />
              <span>can_view_activity_logs</span>
            </label>
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
          >
            Save Staff Permissions
          </button>
        </form>
      )}

      {/* AUDIT LOGS */}
      {activeTab === "audit" && (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-2 text-xs">
          <h2 className="text-sm font-bold text-[#29221E] mb-2">
            Admin & Security Audit Logs (Asia/Kolkata)
          </h2>
          {initialLogs.length === 0 ? (
            <p className="text-[#5E524C]">No audit log entries recorded yet.</p>
          ) : (
            initialLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between rounded-xl bg-[#FFF8EC] p-3"
              >
                <span>
                  <strong>{log.action}</strong> ({log.entity_type}) •{" "}
                  {log.actor_role ?? "system"}
                </span>
                <span className="text-[11px] text-[#5E524C]">
                  {formatISTDateTime(log.created_at, locale)}
                </span>
              </div>
            ))
          )}
        </div>
      )}

      {/* PLATFORM SETTINGS */}
      {activeTab === "settings" && (
        <form
          onSubmit={handleSaveSettings}
          className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4 max-w-lg"
        >
          <h2 className="text-sm font-bold text-[#29221E]">
            Platform Settings & Commission Rate
          </h2>
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              Default Commission Rate (%)
            </label>
            <input
              type="number"
              step="0.5"
              min={0}
              max={50}
              value={commissionPct}
              onChange={(e) => setCommissionPct(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#29221E]">
              Launch District Slug
            </label>
            <input
              type="text"
              value={launchDistrict}
              onChange={(e) => setLaunchDistrict(e.target.value)}
              className="mt-1 min-h-[42px] w-full rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
          >
            Save Platform Settings
          </button>
        </form>
      )}
    </div>
  );
}
