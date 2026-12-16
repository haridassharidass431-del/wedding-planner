import type { SmsProviderKind } from "@/types/domain";

/**
 * Public environment configuration safe to access in both Client and Server code.
 * Never place secrets or service-role keys here.
 */
export function getPublicEnv() {
  return {
    appUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    appName: process.env.NEXT_PUBLIC_APP_NAME ?? "HAVENTRA",
    supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    timezone: process.env.NEXT_PUBLIC_TIMEZONE ?? "Asia/Kolkata",
    currency: process.env.NEXT_PUBLIC_CURRENCY ?? "INR",
  };
}

export function isSupabaseConfigured(): boolean {
  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();
  return (
    supabaseUrl.startsWith("https://") &&
    !supabaseUrl.includes("your-project-ref") &&
    supabaseAnonKey.length > 20 &&
    !supabaseAnonKey.includes("your-supabase-anon-key")
  );
}

/**
 * Server-only environment configuration for SMS OTP integration checks.
 * Returns the configured SMS provider or "none" if not yet connected.
 */
export function getServerSmsConfig(): {
  provider: SmsProviderKind;
  isConfigured: boolean;
} {
  const providerRaw = (process.env.SMS_PROVIDER ?? "none").toLowerCase();

  if (providerRaw === "twilio") {
    const ready = Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_VERIFY_SERVICE_SID
    );
    return { provider: "twilio", isConfigured: ready };
  }

  if (providerRaw === "msg91") {
    const ready = Boolean(process.env.SMS_API_KEY && process.env.SMS_SENDER_ID);
    return { provider: "msg91", isConfigured: ready };
  }

  return { provider: "none", isConfigured: false };
}
