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
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-gradient-to-r from-[#8B1428] via-[#6E0F1F] to-[#4A0B17] p-5 text-white shadow-md sm:p-6">
        <h1 className="font-display text-2xl sm:text-3xl font-bold">
          {t.customer.notificationsTitle}
        </h1>
        {items.some((n) => !n.is_read) && (
          <button
            type="button"
            onClick={markAllRead}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-white px-3.5 py-2 text-xs font-semibold text-[#29221E] hover:bg-[#FFF8EC]"
          >
            <CheckCheck className="h-3.5 w-3.5 text-[#8B1428]" />
            <span>{locale === "ta" ? "அனைத்தையும் படித்ததாகக் குறி" : "Mark all read"}</span>
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-8 text-center shadow-xs">
          <Bell className="mx-auto h-10 w-10 text-[#8B1428]" />
          <p className="mt-3 text-sm font-bold text-[#29221E]">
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
              className={`rounded-2xl border p-4 shadow-xs ${
                n.is_read
                  ? "border-[#C9A24A]/35 bg-white"
                  : "border-[#C9A24A] bg-[#FFF8EC]/70"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-bold text-[#29221E]">
                  {locale === "ta" && n.title_ta ? n.title_ta : n.title_en}
                </h2>
                <span className="text-[11px] text-[#5E524C]">
                  {formatISTDateTime(n.created_at, locale)}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#5E524C]">
                {locale === "ta" && n.body_ta ? n.body_ta : n.body_en}
              </p>
              {n.link_url && (
                <Link
                  href={n.link_url}
                  className="mt-2 inline-block text-xs font-semibold text-[#8B1428] hover:underline"
                >
                  {locale === "ta" ? "விவரங்களைப் பார்க்க →" : "View details →"}
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
