"use client";

import { useState } from "react";
import {
  Activity,
  Award,
  CalendarCheck,
  KeyRound,
  ShieldCheck,
  Store,
  Users,
} from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR } from "@/lib/utils/format";

type AdminTab =
  | "approvals"
  | "customers"
  | "bookings"
  | "staff"
  | "activity"
  | "leaderboard";

export function AdminDashboardClient({
  supabaseReady,
  roleLabel,
}: {
  supabaseReady: boolean;
  roleLabel: string;
}) {
  const { locale } = useLanguage();
  const [activeTab, setActiveTab] = useState<AdminTab>("approvals");

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "approvals", label: "Vendor Approvals", icon: Store },
    { id: "customers", label: "Customers", icon: Users },
    { id: "bookings", label: "Bookings", icon: CalendarCheck },
    { id: "staff", label: "Staff Permissions", icon: KeyRound },
    { id: "activity", label: "Activity Logs", icon: Activity },
    { id: "leaderboard", label: "Leaderboard", icon: Award },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7C1D26] px-3 py-1 text-xs font-semibold text-white">
            <ShieldCheck className="h-3.5 w-3.5 text-[#E9C46A]" />
            <span>HAVENTRA Governance • {roleLabel}</span>
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold text-[#1B1615]">
            {locale === "ta"
              ? "நிர்வாகம் & பணியாளர் கட்டுப்பாட்டு மையம்"
              : "Admin & Staff Command Center"}
          </h1>
        </div>
      </div>

      {!supabaseReady && (
        <div className="mb-6 rounded-2xl border border-[#DFCDAE] bg-[#FFF8EB] p-4 text-xs text-[#6E490E]">
          <strong>Phase 1 RBAC Preview:</strong> In production, <code>proxy.ts</code> and server-side guards restrict <code>/admin</code> strictly to <code>admin</code> and authorized <code>staff</code> accounts with verified permissions in <code>public.staff_permissions</code>.
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2 border-b border-[#E8DBC5] pb-3">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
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

      {activeTab === "approvals" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Manual Vendor Verification & Approval Queue
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Approvals execute via server-only <code>POST /api/admin/vendors/[id]/approve</code> using <code>SUPABASE_SERVICE_ROLE_KEY</code> after checking <code>can_approve_vendors</code>.
          </p>
        </div>
      )}

      {activeTab === "customers" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Customer Directory & Dual-OTP Status
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Protected by <code>can_manage_customers</code> RLS helper. Displays Gmail verification and Mobile OTP verification state.
          </p>
        </div>
      )}

      {activeTab === "bookings" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Platform Booking Oversight (INR / IST)
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Monitor pending, accepted, rejected, cancelled, and completed bookings across all Tamil Nadu districts.
          </p>
        </div>
      )}

      {activeTab === "staff" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Granular Staff Permissions Matrix
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {[
              "can_approve_vendors",
              "can_manage_customers",
              "can_manage_bookings",
              "can_view_activity_logs",
              "can_manage_staff",
            ].map((perm) => (
              <div
                key={perm}
                className="rounded-xl border border-[#EFE5D5] bg-[#FCF9F2] px-3.5 py-2.5 font-mono text-[#1B1615]"
              >
                {perm}
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "activity" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Immutable Activity & Security Audit Logs
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Tracks vendor approvals, booking state transitions, and administrative actions in <code>Asia/Kolkata</code> timestamps.
          </p>
        </div>
      )}

      {activeTab === "leaderboard" && (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-6">
          <h2 className="text-base font-bold text-[#1B1615]">
            Vendor Performance Leaderboard
          </h2>
          <p className="mt-1 text-xs text-[#5F5551]">
            Backed by <code>public.vendor_leaderboard</code> SQL view ranking completed bookings, total GMV ({formatINR(0)}+), and average customer rating.
          </p>
        </div>
      )}
    </div>
  );
}
