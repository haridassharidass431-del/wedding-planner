"use client";

import { useMemo } from "react";
import { BarChart3, Download, MapPin, TrendingUp } from "lucide-react";
import { EVENT_CATEGORIES } from "@/lib/constants/categories";
import { TAMIL_NADU_DISTRICTS } from "@/lib/constants/districts";
import { formatINR } from "@/lib/utils/format";
import type { AdminPaymentRow } from "./AdminFinancePanel";

interface ReportProfileRow {
  id: string;
  role: string;
  email_verified: boolean;
  mobile_verified: boolean;
  created_at: string;
}

interface ReportVendorRow {
  id: string;
  category: string;
  district: string;
  approval_status: string;
  created_at: string;
}

interface ReportBookingRow {
  id: string;
  vendor_id: string;
  district: string;
  event_type: string;
  total_amount_inr: number;
  status: string;
  created_at: string;
}

function groupByMonth(items: { created_at: string }[]) {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = item.created_at?.slice(0, 7) || "Unknown";
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
}

export function AdminReportsPanel({
  profiles,
  vendors,
  bookings,
  payments,
}: {
  profiles: ReportProfileRow[];
  vendors: ReportVendorRow[];
  bookings: ReportBookingRow[];
  payments: AdminPaymentRow[];
}) {
  const customers = profiles.filter((p) => p.role === "customer");
  const dualVerifiedCustomers = customers.filter(
    (c) => c.email_verified && c.mobile_verified
  ).length;

  const customerGrowth = useMemo(() => groupByMonth(customers), [customers]);
  const vendorRegistrations = useMemo(() => groupByMonth(vendors), [vendors]);
  const bookingTrends = useMemo(() => groupByMonth(bookings), [bookings]);

  const verifiedPaymentByBooking = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of payments) {
      if (p.verified_via_webhook && p.status === "captured") {
        map.set(p.booking_id, (map.get(p.booking_id) ?? 0) + p.amount_inr);
      }
    }
    return map;
  }, [payments]);

  const vendorCategoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const v of vendors) map.set(v.id, v.category);
    return map;
  }, [vendors]);

  const categoryPerformance = useMemo(() => {
    const stats = new Map<
      string,
      { vendors: number; bookings: number; verifiedRevenue: number }
    >();
    for (const c of EVENT_CATEGORIES) {
      stats.set(c.slug, { vendors: 0, bookings: 0, verifiedRevenue: 0 });
    }
    for (const v of vendors) {
      const curr = stats.get(v.category) ?? {
        vendors: 0,
        bookings: 0,
        verifiedRevenue: 0,
      };
      curr.vendors += 1;
      stats.set(v.category, curr);
    }
    for (const b of bookings) {
      const cat = vendorCategoryMap.get(b.vendor_id) ?? "other";
      const curr = stats.get(cat) ?? {
        vendors: 0,
        bookings: 0,
        verifiedRevenue: 0,
      };
      curr.bookings += 1;
      curr.verifiedRevenue += verifiedPaymentByBooking.get(b.id) ?? 0;
      stats.set(cat, curr);
    }
    return Array.from(stats.entries()).sort(
      (a, b) => b[1].vendors + b[1].bookings - (a[1].vendors + a[1].bookings)
    );
  }, [vendors, bookings, vendorCategoryMap, verifiedPaymentByBooking]);

  const locationPerformance = useMemo(() => {
    const stats = new Map<
      string,
      { vendors: number; bookings: number; verifiedRevenue: number }
    >();
    for (const v of vendors) {
      const curr = stats.get(v.district) ?? {
        vendors: 0,
        bookings: 0,
        verifiedRevenue: 0,
      };
      curr.vendors += 1;
      stats.set(v.district, curr);
    }
    for (const b of bookings) {
      const curr = stats.get(b.district) ?? {
        vendors: 0,
        bookings: 0,
        verifiedRevenue: 0,
      };
      curr.bookings += 1;
      curr.verifiedRevenue += verifiedPaymentByBooking.get(b.id) ?? 0;
      stats.set(b.district, curr);
    }
    return Array.from(stats.entries()).sort(
      (a, b) => b[1].bookings + b[1].vendors - (a[1].bookings + a[1].vendors)
    );
  }, [vendors, bookings, verifiedPaymentByBooking]);

  function exportSummaryCsv() {
    const rows = [
      ["Section", "Key", "Count/Primary", "VerifiedRevenueINR"],
      ...customerGrowth.map(([m, c]) => ["CustomerGrowth", m, String(c), "0"]),
      ...vendorRegistrations.map(([m, c]) => [
        "VendorRegistrations",
        m,
        String(c),
        "0",
      ]),
      ...categoryPerformance.map(([slug, st]) => [
        "CategoryPerformance",
        slug,
        `${st.vendors} vendors / ${st.bookings} bookings`,
        String(st.verifiedRevenue),
      ]),
      ...locationPerformance.map(([dist, st]) => [
        "LocationPerformance",
        dist,
        `${st.vendors} vendors / ${st.bookings} bookings`,
        String(st.verifiedRevenue),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `haventra-admin-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#C9A24A]/40 bg-white p-5">
        <div>
          <h2 className="text-base font-bold text-[#29221E] flex items-center gap-2">
            <BarChart3 className="h-4 w-4 text-[#8B1428]" />
            <span>Platform Growth, Performance & Verified Revenue Reports</span>
          </h2>
          <p className="mt-1 text-xs text-[#5E524C]">
            Real metrics derived strictly from PostgreSQL records. Revenue reflects webhook-verified captured payments only.
          </p>
        </div>

        <button
          type="button"
          onClick={exportSummaryCsv}
          className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-[#8B1428] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F]"
        >
          <Download className="h-3.5 w-3.5 text-[#C9A24A]" />
          <span>Export CSV Report</span>
        </button>
      </div>

      {/* Growth & Booking Trends Grid */}
      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2.5 text-xs">
          <h3 className="font-bold text-[#29221E] flex items-center gap-1.5">
            <TrendingUp className="h-4 w-4 text-[#8B1428]" />
            <span>Customer Growth</span>
          </h3>
          <p className="text-[#5E524C]">
            Total Customers: <strong>{customers.length}</strong> (
            {dualVerifiedCustomers} dual-verified)
          </p>
          {customerGrowth.length === 0 ? (
            <p className="text-[#5E524C]">No customer signups recorded yet.</p>
          ) : (
            customerGrowth.map(([month, count]) => (
              <div
                key={month}
                className="flex justify-between rounded-lg bg-[#FFF8EC] px-3 py-1.5"
              >
                <span>{month}</span>
                <strong className="text-[#8B1428]">{count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2.5 text-xs">
          <h3 className="font-bold text-[#29221E]">Vendor Registrations</h3>
          <p className="text-[#5E524C]">
            Approved:{" "}
            <strong>
              {vendors.filter((v) => v.approval_status === "approved").length}
            </strong>{" "}
            • Pending:{" "}
            <strong>
              {vendors.filter((v) => v.approval_status === "pending").length}
            </strong>
          </p>
          {vendorRegistrations.length === 0 ? (
            <p className="text-[#5E524C]">No vendor applications yet.</p>
          ) : (
            vendorRegistrations.map(([month, count]) => (
              <div
                key={month}
                className="flex justify-between rounded-lg bg-[#FFF8EC] px-3 py-1.5"
              >
                <span>{month}</span>
                <strong className="text-[#8B1428]">{count}</strong>
              </div>
            ))
          )}
        </div>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 space-y-2.5 text-xs">
          <h3 className="font-bold text-[#29221E]">Booking Trends</h3>
          <p className="text-[#5E524C]">
            Completed:{" "}
            <strong>
              {bookings.filter((b) => b.status === "completed").length}
            </strong>{" "}
            • Accepted:{" "}
            <strong>
              {bookings.filter((b) => b.status === "accepted").length}
            </strong>
          </p>
          {bookingTrends.length === 0 ? (
            <p className="text-[#5E524C]">No bookings recorded yet.</p>
          ) : (
            bookingTrends.map(([month, count]) => (
              <div
                key={month}
                className="flex justify-between rounded-lg bg-[#FFF8EC] px-3 py-1.5"
              >
                <span>{month}</span>
                <strong className="text-[#8B1428]">{count}</strong>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Category Performance & Location-wise Performance */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#29221E]">
            Category Performance
          </h3>
          <div className="space-y-2">
            {categoryPerformance.map(([slug, st]) => {
              const catObj = EVENT_CATEGORIES.find((c) => c.slug === slug);
              return (
                <div
                  key={slug}
                  className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
                >
                  <span className="font-semibold text-[#29221E]">
                    {catObj?.nameEn ?? slug}
                  </span>
                  <span className="text-[#5E524C]">
                    {st.vendors} vendors • {st.bookings} bookings •{" "}
                    <strong className="text-[#8B1428]">
                      {formatINR(st.verifiedRevenue)}
                    </strong>
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#29221E] flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#8B1428]" />
            <span>Location-wise Performance (Tamil Nadu)</span>
          </h3>
          {locationPerformance.length === 0 ? (
            <p className="text-[#5E524C]">
              Location performance fills automatically as Tamil Nadu vendors and bookings arrive.
            </p>
          ) : (
            <div className="space-y-2">
              {locationPerformance.map(([dist, st]) => {
                const distObj = TAMIL_NADU_DISTRICTS.find((d) => d.slug === dist);
                return (
                  <div
                    key={dist}
                    className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
                  >
                    <span className="font-semibold text-[#29221E]">
                      {distObj?.nameEn ?? dist}
                    </span>
                    <span className="text-[#5E524C]">
                      {st.vendors} vendors • {st.bookings} bookings •{" "}
                      <strong className="text-[#8B1428]">
                        {formatINR(st.verifiedRevenue)}
                      </strong>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
