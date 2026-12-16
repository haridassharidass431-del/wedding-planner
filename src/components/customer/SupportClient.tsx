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
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1615]">
          {t.customer.supportTitle}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#5F5551]">
          {locale === "ta"
            ? "முன்பதிவு, கட்டணம் அல்லது விற்பனையாளர் தொடர்பான உதவிகளுக்கு எங்களைத் தொடர்பு கொள்ளுங்கள்."
            : "Raise an enquiry or booking support ticket directly with HAVENTRA Support."}
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#E8DBC5] bg-white p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-bold text-[#1B1615]">
          <LifeBuoy className="h-4 w-4 text-[#7C1D26]" />
          <span>New Support Request</span>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3F3735]">
            Subject
          </label>
          <input
            type="text"
            required
            minLength={4}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="e.g. Booking date confirmation help"
            className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3F3735]">
            Details
          </label>
          <textarea
            rows={3}
            required
            minLength={10}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Include booking reference (HVT-...) if applicable..."
            className="mt-1 w-full rounded-xl border border-[#DFCDAE] bg-[#FCF9F2] px-3 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#7C1D26] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#581219] disabled:opacity-60"
        >
          <Send className="h-3.5 w-3.5" />
          <span>{submitting ? "Sending..." : "Submit Ticket"}</span>
        </button>

        {statusMsg && (
          <p className="rounded-xl bg-[#F4ECE0] p-3 text-xs text-[#1B1615]">
            {statusMsg}
          </p>
        )}
      </form>

      <div className="space-y-3">
        {tickets.map((ticket) => (
          <div
            key={ticket.id}
            className="rounded-2xl border border-[#E8DBC5] bg-white p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#1B1615]">
                {ticket.subject}
              </h2>
              <span className="rounded-full bg-[#F5E6C4] px-2.5 py-0.5 text-[10px] font-bold uppercase text-[#6E490E]">
                {ticket.status}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5F5551]">{ticket.message}</p>
            {ticket.admin_response && (
              <p className="mt-2 rounded-lg bg-[#FCF9F2] p-2.5 text-xs text-[#1B1615]">
                <strong>HAVENTRA Response:</strong> {ticket.admin_response}
              </p>
            )}
            <p className="mt-2 text-[11px] text-[#8A7D77]">
              {formatISTDateTime(ticket.created_at, locale)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
