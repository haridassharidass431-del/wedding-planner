"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatISTDateTime } from "@/lib/utils/format";
import type { NotificationItem } from "@/types/domain";

export function NotificationsClient({
  notifications: initialNotifications,
}: {
  notifications: NotificationItem[];
}) {
  const { locale, t } = useLanguage();
  const [items, setItems] = useState(initialNotifications);

  async function markAllRead() {
    const res = await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    if (res.ok) {
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#1B1615]">
          {t.customer.notificationsTitle}
        </h1>
        {items.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={markAllRead}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DFCDAE] bg-white px-3 py-2 text-xs font-semibold text-[#3F3735] hover:border-[#7C1D26]"
          >
            <CheckCheck className="h-3.5 w-3.5" />
            <span>Mark all read</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E8DBC5] bg-white p-8 text-center">
          <Bell className="mx-auto h-10 w-10 text-[#C8922A]" />
          <p className="mt-3 text-sm font-bold text-[#1B1615]">
            {locale === "ta"
              ? "புதிய அறிவிப்புகள் இல்லை"
              : "No notifications yet"}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <div
              key={n.id}
              className={`rounded-2xl border p-4 ${
                n.is_read
                  ? "border-[#E8DBC5] bg-white"
                  : "border-[#C8922A] bg-[#FFF8EB]"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-[#1B1615]">
                  {locale === "ta" && n.title_ta ? n.title_ta : n.title_en}
                </h2>
                <span className="text-[11px] text-[#8A7D77]">
                  {formatISTDateTime(n.created_at, locale)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#5F5551]">
                {locale === "ta" && n.body_ta ? n.body_ta : n.body_en}
              </p>
              {n.link_url && (
                <Link
                  href={n.link_url}
                  className="mt-2 inline-block text-xs font-semibold text-[#7C1D26] hover:underline"
                >
                  View details →
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
