"use client";

import { useState } from "react";
import { LifeBuoy, Send } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatISTDateTime } from "@/lib/utils/format";
import type { SupportTicketItem } from "@/types/domain";

export function SupportClient({
  tickets: initialTickets,
  roleContext = "customer",
}: {
  tickets: SupportTicketItem[];
  roleContext?: "customer" | "vendor";
}) {
  const { locale, t } = useLanguage();
  const [tickets, setTickets] = useState(initialTickets);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg(null);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleContext, subject, message }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg(data.error ?? "Unable to submit support ticket.");
        return;
      }
      setTickets((prev) => [data.ticket, ...prev]);
      setSubject("");
      setMessage("");
      setStatusMsg("Support ticket submitted.");
    } catch {
      setStatusMsg("Network error submitting support ticket.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          {t.customer.supportTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-slate-200">
          {locale === "ta"
            ? "முன்பதிவு, கட்டணம் அல்லது விற்பனையாளர் தொடர்பான உதவிகளுக்கு எங்களைத் தொடர்பு கொள்ளுங்கள்."
            : "Raise an enquiry or booking support ticket directly with HAVENTRA Support."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4 shadow-xs"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#29221E]">
          <LifeBuoy className="h-4 w-4 text-[#8B1428]" />
          <span>{locale === "ta" ? "புதிய உதவி கோரிக்கை" : "New Support Request"}</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#29221E]">
            {locale === "ta" ? "தலைப்பு" : "Subject"}
          </label>
          <input
            type="text"
            required
            minLength={4}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Booking date confirmation help"
            className="mt-1 min-h-[44px] w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2.5 text-sm focus:border-[#8B1428] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#29221E]">
            {locale === "ta" ? "விவரங்கள்" : "Details"}
          </label>
          <textarea
            rows={3}
            required
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Include booking reference (HVT-...) if applicable..."
            className="mt-1 w-full rounded-xl border border-[#C9A24A]/35 bg-[#FFF8EC] px-3 py-2.5 text-sm focus:border-[#8B1428] focus:bg-white focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#8B1428] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? "Sending..." : locale === "ta" ? "அனுப்புக" : "Submit Ticket"}</span>
        </button>

        {statusMsg && (
          <p className="rounded-xl bg-slate-100 p-3 text-xs text-[#29221E]">
            {statusMsg}
          </p>
        )}
      </form>

      <div className="space-y-3">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#29221E]">
                {ticket.subject}
              </h2>
              <span className="rounded-full bg-[#8B1428] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#C9A24A]">
                {ticket.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5E524C]">{ticket.message}</p>
            {ticket.admin_response && (
              <p className="mt-2 rounded-lg bg-[#FFF8EC] p-2.5 text-xs text-[#29221E]">
                <strong className="text-[#8B1428]">HAVENTRA Response:</strong>{" "}
                {ticket.admin_response}
              </p>
            )}
            <p className="mt-2 text-[11px] text-[#5E524C]">
              {formatISTDateTime(ticket.created_at, locale)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
