import type { Locale } from "@/types/domain";

/**
 * Formats an integer amount in Indian Rupees (INR) using the Indian numbering system.
 */
export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Formats a date/timestamp consistently in Asia/Kolkata (IST).
 */
export function formatISTDate(
  input: string | Date,
  locale: Locale = "en"
): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return String(input);
  }
  return new Intl.DateTimeFormat(locale === "ta" ? "ta-IN" : "en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a timestamp with date and time in Asia/Kolkata (IST).
 */
export function formatISTDateTime(
  input: string | Date,
  locale: Locale = "en"
): string {
  const date = typeof input === "string" ? new Date(input) : input;
  if (Number.isNaN(date.getTime())) {
    return String(input);
  }
  return new Intl.DateTimeFormat(locale === "ta" ? "ta-IN" : "en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}
