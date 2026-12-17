"use client";

import { useState } from "react";
import { CheckCircle2, CreditCard, Lock, Percent, RefreshCw } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatINR, formatISTDateTime } from "@/lib/utils/format";

export interface AdminPaymentRow {
  id: string;
  booking_id: string;
  amount_inr: number;
  gateway: string;
  gateway_order_id: string | null;
  gateway_payment_id: string | null;
  status: string;
  verified_via_webhook: boolean;
  paid_at: string | null;
  created_at: string;
}

export interface AdminTransactionRow {
  id: string;
  tx_type: string;
  amount_inr: number;
  status: string;
  external_ref: string | null;
  created_at: string;
}

export interface AdminRefundRow {
  id: string;
  payment_id: string;
  booking_id: string;
  amount_inr: number;
  reason: string;
  status: string;
  created_at: string;
}

export interface AdminCommissionRow {
  id: string;
  booking_id: string;
  vendor_id: string;
  gross_amount_inr: number;
  commission_rate_pct: number;
  commission_amount_inr: number;
  vendor_net_inr: number;
  settlement_status: string;
  created_at: string;
}

export interface AdminSubscriptionRow {
  id: string;
  vendor_id: string;
  plan_code: string;
  price_inr: number;
  status: string;
  created_at: string;
}

export function AdminFinancePanel({
  commissionPct,
  payments,
  transactions,
  refunds: initialRefunds,
  commissions: initialCommissions,
  subscriptions: initialSubscriptions,
  vendorNameMap,
  onFeedback,
}: {
  commissionPct: number;
  payments: AdminPaymentRow[];
  transactions: AdminTransactionRow[];
  refunds: AdminRefundRow[];
  commissions: AdminCommissionRow[];
  subscriptions: AdminSubscriptionRow[];
  vendorNameMap: Record<string, string>;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();
  const [commissions, setCommissions] = useState(initialCommissions);
  const [refunds, setRefunds] = useState(initialRefunds);
  const [subscriptions, setSubscriptions] = useState(initialSubscriptions);

  const verifiedCapturedPayments = payments.filter(
    (p) => p.verified_via_webhook && p.status === "captured"
  );
  const verifiedRevenueInr = verifiedCapturedPayments.reduce(
    (s, p) => s + p.amount_inr,
    0
  );
  const totalCommissionInr = commissions.reduce(
    (s, c) => s + c.commission_amount_inr,
    0
  );

  async function handleFinanceAction(payload: Record<string, unknown>) {
    onFeedback(null);
    const res = await fetch("/api/admin/finance", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      onFeedback(data.error ?? "Financial governance update failed.");
      return;
    }

    if (payload.entity === "commission" && data.commission) {
      setCommissions((prev) =>
        prev.map((c) => (c.id === data.commission.id ? data.commission : c))
      );
      onFeedback("Commission settlement updated.");
    } else if (payload.entity === "refund" && data.refund) {
      setRefunds((prev) =>
        prev.map((r) => (r.id === data.refund.id ? data.refund : r))
      );
      onFeedback("Refund status updated.");
    } else if (payload.entity === "subscription" && data.subscription) {
      setSubscriptions((prev) =>
        prev.map((s) => (s.id === data.subscription.id ? data.subscription : s))
      );
      onFeedback("Vendor subscription updated.");
    }
  }

  return (
    <div className="space-y-6">
      {/* Strict Webhook Security Notice */}
      <div className="rounded-2xl border border-[#C9A24A]/50 bg-[#FFF8EC] p-4 text-xs text-[#29221E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <Lock className="h-4 w-4 shrink-0 mt-0.5 text-[#8B1428]" />
          <div>
            <p className="font-bold">
              Server-Verified Payment Enforcement (Webhook Only)
            </p>
            <p className="mt-0.5 text-[#5E524C]">
              Payments can only be marked <code>captured</code> via HMAC-SHA256 verified <code>POST /api/payments/webhook</code>. Default platform commission: <strong>{commissionPct}%</strong>.
            </p>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-[11px] text-[#5E524C]">Verified Revenue (INR)</p>
          <p className="text-lg font-bold text-[#8B1428]">
            {formatINR(verifiedRevenueInr)}
          </p>
        </div>
      </div>

      {/* Finance Summary Tiles */}
      <div className="grid gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4">
          <p className="text-xs text-[#5E524C]">Verified Captured Payments</p>
          <p className="mt-1 text-xl font-bold text-[#8B1428]">
            {verifiedCapturedPayments.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4">
          <p className="text-xs text-[#5E524C]">Verified Revenue</p>
          <p className="mt-1 text-xl font-bold text-[#8B1428]">
            {formatINR(verifiedRevenueInr)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4">
          <p className="text-xs text-[#5E524C]">Platform Commissions</p>
          <p className="mt-1 text-xl font-bold text-[#8B1428]">
            {formatINR(totalCommissionInr)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4">
          <p className="text-xs text-[#5E524C]">Refund Requests</p>
          <p className="mt-1 text-xl font-bold text-[#8B1428]">{refunds.length}</p>
        </div>
      </div>

      {/* Verified Payments & Transactions */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
          <CreditCard className="h-4 w-4 text-[#8B1428]" />
          <span>Payments Ledger ({payments.length})</span>
        </h2>
        {payments.length === 0 ? (
          <p className="text-xs text-[#5E524C]">
            No payment gateway orders recorded yet. Verified transactions will appear automatically once gateway webhooks fire.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {payments.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
              >
                <div>
                  <span className="font-mono font-bold text-[#29221E]">
                    {p.gateway_payment_id || p.gateway_order_id || p.id.slice(0, 8)}
                  </span>
                  <span className="ml-2 text-[#5E524C]">
                    ({p.gateway}) • {formatISTDateTime(p.created_at, locale)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      p.verified_via_webhook
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-amber-100 text-amber-800"
                    }`}
                  >
                    {p.verified_via_webhook && <CheckCircle2 className="h-3 w-3" />}
                    {p.status} {p.verified_via_webhook ? "(Verified)" : "(Unverified)"}
                  </span>
                  <strong className="text-[#8B1428]">
                    {formatINR(p.amount_inr)}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Commissions Settlement */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
          <Percent className="h-4 w-4 text-[#8B1428]" />
          <span>Vendor Commissions ({commissions.length})</span>
        </h2>
        {commissions.length === 0 ? (
          <p className="text-xs text-[#5E524C]">No commission records yet.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {commissions.map((c) => (
              <div
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
              >
                <div>
                  <p className="font-bold text-[#29221E]">
                    {vendorNameMap[c.vendor_id] ?? c.vendor_id.slice(0, 8)} • Gross{" "}
                    {formatINR(c.gross_amount_inr)}
                  </p>
                  <p className="text-[#5E524C]">
                    Commission ({c.commission_rate_pct}%):{" "}
                    <strong>{formatINR(c.commission_amount_inr)}</strong> • Vendor Net:{" "}
                    {formatINR(c.vendor_net_inr)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-[#FFF3D6] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                    {c.settlement_status}
                  </span>
                  {c.settlement_status === "pending" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          handleFinanceAction({
                            entity: "commission",
                            id: c.id,
                            settlementStatus: "settled",
                          })
                        }
                        className="min-h-[34px] rounded-lg bg-[#8B1428] px-3 py-1 font-semibold text-white"
                      >
                        Mark Settled
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleFinanceAction({
                            entity: "commission",
                            id: c.id,
                            settlementStatus: "waived",
                          })
                        }
                        className="min-h-[34px] rounded-lg border border-[#C9A24A]/50 bg-white px-2.5 py-1 font-semibold text-[#29221E]"
                      >
                        Waive
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Refunds & Subscriptions Grid */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#29221E] flex items-center gap-2">
            <RefreshCw className="h-4 w-4 text-[#8B1428]" />
            <span>Refund Tracking ({refunds.length})</span>
          </h2>
          {refunds.length === 0 ? (
            <p className="text-xs text-[#5E524C]">No refund requests.</p>
          ) : (
            <div className="space-y-2 text-xs">
              {refunds.map((r) => (
                <div key={r.id} className="rounded-xl bg-[#FFF8EC] p-3 space-y-2">
                  <div className="flex justify-between">
                    <strong>{formatINR(r.amount_inr)}</strong>
                    <span className="rounded-full bg-[#FFF3D6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                      {r.status}
                    </span>
                  </div>
                  <p className="text-[#5E524C]">{r.reason}</p>
                  {r.status === "requested" && (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          handleFinanceAction({
                            entity: "refund",
                            id: r.id,
                            status: "approved",
                          })
                        }
                        className="rounded-lg bg-emerald-700 px-2.5 py-1 font-semibold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          handleFinanceAction({
                            entity: "refund",
                            id: r.id,
                            status: "rejected",
                          })
                        }
                        className="rounded-lg bg-rose-700 px-2.5 py-1 font-semibold text-white"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                  {r.status === "approved" && (
                    <button
                      type="button"
                      onClick={() =>
                        handleFinanceAction({
                          entity: "refund",
                          id: r.id,
                          status: "processed",
                        })
                      }
                      className="rounded-lg bg-[#8B1428] px-2.5 py-1 font-semibold text-white"
                    >
                      Mark Processed
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#29221E]">
            Vendor Subscriptions ({subscriptions.length})
          </h2>
          {subscriptions.length === 0 ? (
            <p className="text-xs text-[#5E524C]">
              Vendor subscriptions will appear here after vendor approval.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#FFF8EC] p-3"
                >
                  <div>
                    <p className="font-bold text-[#29221E]">
                      {vendorNameMap[sub.vendor_id] ?? sub.vendor_id.slice(0, 8)}
                    </p>
                    <p className="text-[#5E524C]">
                      {sub.plan_code} • {formatINR(sub.price_inr)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#FFF3D6] px-2 py-0.5 text-[10px] font-bold uppercase text-[#7A5B14]">
                      {sub.status}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        handleFinanceAction({
                          entity: "subscription",
                          id: sub.id,
                          status: sub.status === "active" ? "cancelled" : "active",
                        })
                      }
                      className="rounded-lg border border-[#C9A24A]/50 bg-white px-2.5 py-1 font-semibold text-[#29221E]"
                    >
                      {sub.status === "active" ? "Pause" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Transaction Audit Strip */}
      {transactions.length > 0 && (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-2 text-xs">
          <h3 className="text-sm font-bold text-[#29221E]">
            Verified Transaction Entries ({transactions.length})
          </h3>
          {transactions.slice(0, 20).map((tx) => (
            <div
              key={tx.id}
              className="flex items-center justify-between rounded-xl bg-[#FFF8EC] px-3 py-2"
            >
              <span>
                <strong className="uppercase">{tx.tx_type}</strong> •{" "}
                {tx.external_ref ?? tx.id.slice(0, 8)}
              </span>
              <span className="font-bold text-[#8B1428]">
                {formatINR(tx.amount_inr)} ({tx.status})
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
