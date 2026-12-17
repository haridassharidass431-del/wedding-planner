"use client";

import { useMemo, useState } from "react";
import { Calendar, ChevronLeft, ChevronRight, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { formatISTDate } from "@/lib/utils/format";
import type { AvailabilityStatus } from "@/types/domain";

export interface VendorAvailabilitySlot {
  id: string;
  available_date: string;
  status: AvailabilityStatus;
  note: string | null;
}

const WEEKDAYS_EN = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const WEEKDAYS_TA = ["ஞா", "தி", "செ", "பு", "வி", "வெ", "ச"];

function formatYmd(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

export function VendorAvailabilityCalendar({
  vendorId,
  availability,
  onSlotSaved,
  onFeedback,
}: {
  vendorId: string | null;
  availability: VendorAvailabilitySlot[];
  onSlotSaved: (slot: VendorAvailabilitySlot) => void;
  onFeedback: (msg: string | null) => void;
}) {
  const { locale } = useLanguage();
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-based
  const [availDate, setAvailDate] = useState(
    formatYmd(today.getFullYear(), today.getMonth(), today.getDate())
  );
  const [availStatus, setAvailStatus] = useState<"available" | "blocked">("blocked");
  const [availNote, setAvailNote] = useState("");
  const [saving, setSaving] = useState(false);

  const slotMap = useMemo(() => {
    const map = new Map<string, VendorAvailabilitySlot>();
    for (const s of availability) {
      map.set(s.available_date, s);
    }
    return map;
  }, [availability]);

  const monthLabel = useMemo(() => {
    const d = new Date(viewYear, viewMonth, 1);
    return d.toLocaleDateString(locale === "ta" ? "ta-IN" : "en-IN", {
      month: "long",
      year: "numeric",
    });
  }, [viewYear, viewMonth, locale]);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(viewYear, viewMonth, 1).getDay();

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  async function handleSaveAvailability(e: React.FormEvent) {
    e.preventDefault();
    if (!availDate) return;
    setSaving(true);
    onFeedback(null);

    try {
      const res = await fetch("/api/vendor/availability", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          availableDate: availDate,
          status: availStatus,
          note: availNote || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        onFeedback(data.error ?? "Failed to update availability.");
        return;
      }
      onSlotSaved(data.slot);
      setAvailNote("");
      onFeedback(
        locale === "ta"
          ? `${availDate} தேதி நிலை மாற்றப்பட்டது.`
          : `Calendar updated for ${availDate}.`
      );
    } catch {
      onFeedback("Network error while saving availability.");
    } finally {
      setSaving(false);
    }
  }

  const selectedSlot = availDate ? slotMap.get(availDate) : undefined;

  return (
    <div className="space-y-5">
      {/* Interactive Month Grid Calendar */}
      <div className="rounded-2xl border border-[#C9A24A]/35 bg-white p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#8B1428]" />
            <h2 className="text-sm sm:text-base font-bold text-[#29221E]">
              {locale === "ta"
                ? "நிகழ்வு தேதி நாட்காட்டி"
                : "Monthly Availability Calendar"}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={prevMonth}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C9A24A]/35 bg-[#FFF8EC] text-[#29221E] hover:border-[#8B1428]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[130px] text-center text-xs sm:text-sm font-bold text-[#29221E]">
              {monthLabel}
            </span>
            <button
              type="button"
              onClick={nextMonth}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C9A24A]/35 bg-[#FFF8EC] text-[#29221E] hover:border-[#8B1428]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap gap-3 text-[11px] font-medium text-[#5E524C]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-emerald-100 border border-emerald-400" />
            {locale === "ta" ? "கிடைக்கும்" : "Available"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-rose-100 border border-rose-400" />
            {locale === "ta" ? "தடுக்கப்பட்டது" : "Blocked / Unavailable"}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded bg-amber-100 border border-amber-500" />
            {locale === "ta" ? "உறுதி செய்யப்பட்ட முன்பதிவு" : "Confirmed Booking"}
          </span>
        </div>

        {/* Calendar Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center text-xs">
          {(locale === "ta" ? WEEKDAYS_TA : WEEKDAYS_EN).map((dayName) => (
            <div
              key={dayName}
              className="py-1 text-[11px] font-bold text-[#8A7D77]"
            >
              {dayName}
            </div>
          ))}

          {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
            <div key={`empty-${idx}`} />
          ))}

          {Array.from({ length: daysInMonth }).map((_, idx) => {
            const day = idx + 1;
            const ymd = formatYmd(viewYear, viewMonth, day);
            const slot = slotMap.get(ymd);
            const isSelected = availDate === ymd;

            const styleClass =
              slot?.status === "booked"
                ? "border-amber-500 bg-amber-100 text-amber-950 font-bold"
                : slot?.status === "blocked"
                ? "border-rose-300 bg-rose-50 text-rose-800 font-semibold"
                : slot?.status === "available"
                ? "border-emerald-300 bg-emerald-50 text-emerald-900 font-semibold"
                : "border-[#EAD9BF] bg-[#FFF8EC] text-[#29221E] hover:border-[#8B1428]";

            return (
              <button
                key={ymd}
                type="button"
                onClick={() => {
                  setAvailDate(ymd);
                  setAvailNote(slot?.note ?? "");
                  if (slot?.status === "available" || slot?.status === "blocked") {
                    setAvailStatus(slot.status);
                  }
                }}
                className={`min-h-[42px] sm:min-h-[50px] flex flex-col items-center justify-center rounded-xl border text-xs transition ${styleClass} ${
                  isSelected ? "ring-2 ring-[#B42318] ring-offset-1" : ""
                }`}
              >
                <span>{day}</span>
                {slot?.status === "booked" && (
                  <Lock className="mt-0.5 h-2.5 w-2.5 text-amber-800" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Date Update Controls */}
      <form
        onSubmit={handleSaveAvailability}
        className="rounded-2xl border border-[#C9A24A]/35 bg-white p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#29221E]">
            {locale === "ta"
              ? "தேர்ந்தெடுத்த தேதியை மாற்றுக"
              : "Mark Date Available or Unavailable"}
          </h3>
          {selectedSlot?.status === "booked" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
              <Lock className="h-3 w-3" />
              {locale === "ta"
                ? "உறுதி செய்யப்பட்ட முன்பதிவு — பூட்டப்பட்டது"
                : "Confirmed booking — conflict locked"}
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="date"
            required
            value={availDate}
            onChange={(e) => setAvailDate(e.target.value)}
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
          <select
            value={availStatus}
            onChange={(e) =>
              setAvailStatus(
                e.target.value === "available" ? "available" : "blocked"
              )
            }
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          >
            <option value="blocked">
              {locale === "ta"
                ? "கிடைக்காது எனக் குறி (Block)"
                : "Mark Unavailable (Block)"}
            </option>
            <option value="available">
              {locale === "ta"
                ? "கிடைக்கும் எனக் குறி (Available)"
                : "Mark Available"}
            </option>
          </select>
          <input
            type="text"
            value={availNote}
            onChange={(e) => setAvailNote(e.target.value)}
            placeholder={
              locale === "ta" ? "குறிப்பு (விருப்பம்)" : "Optional note (e.g. Muhurtham hold)"
            }
            className="min-h-[44px] rounded-xl border border-[#C9A24A]/50 bg-[#FFF8EC] px-3 py-2 text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={!vendorId || saving || selectedSlot?.status === "booked"}
          className="min-h-[44px] rounded-xl bg-[#8B1428] px-5 py-2 text-xs font-semibold text-white hover:bg-[#6E0F1F] disabled:opacity-50"
        >
          {saving
            ? locale === "ta"
              ? "சேமிக்கிறது..."
              : "Saving..."
            : locale === "ta"
            ? "தேதியைச் சேமி"
            : "Update Calendar"}
        </button>
      </form>

      {/* Date Overrides List */}
      {availability.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-3">
          {availability.map((slot) => (
            <div
              key={slot.id}
              className="rounded-xl border border-[#C9A24A]/35 bg-white p-3.5 text-xs"
            >
              <p className="font-bold text-[#29221E]">
                {formatISTDate(slot.available_date, locale)}
              </p>
              <span
                className={`mt-1 inline-block rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                  slot.status === "booked"
                    ? "bg-amber-100 text-amber-900"
                    : slot.status === "blocked"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-emerald-100 text-emerald-800"
                }`}
              >
                {slot.status}
              </span>
              {slot.note && <p className="mt-1 text-[#5E524C]">{slot.note}</p>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
