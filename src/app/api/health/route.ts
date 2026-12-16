import { NextResponse } from "next/server";
import { getPublicEnv, getServerSmsConfig, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const publicEnv = getPublicEnv();
  const smsConfig = getServerSmsConfig();

  return NextResponse.json({
    ok: true,
    service: publicEnv.appName,
    region: "Tamil Nadu, India",
    currency: publicEnv.currency,
    timezone: publicEnv.timezone,
    integrations: {
      supabase: isSupabaseConfigured() ? "configured" : "pending_configuration",
      gmailOtp: isSupabaseConfigured() ? "ready_via_supabase_auth" : "pending_supabase_configuration",
      mobileOtp: smsConfig.isConfigured
        ? `configured (${smsConfig.provider})`
        : "pending_sms_provider_integration",
    },
  });
}
