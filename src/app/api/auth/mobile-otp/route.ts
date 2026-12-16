import { NextResponse } from "next/server";
import { getServerSmsConfig } from "@/lib/env";
import { mobileOtpRequestSchema } from "@/lib/validation/auth";

export async function GET() {
  const smsConfig = getServerSmsConfig();
  return NextResponse.json({
    configured: smsConfig.isConfigured,
    provider: smsConfig.provider,
    status: smsConfig.isConfigured ? "ready" : "pending_integration",
  });
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = mobileOtpRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error:
            parsed.error.issues[0]?.message ?? "Invalid Indian mobile number.",
        },
        { status: 400 }
      );
    }

    const smsConfig = getServerSmsConfig();
    if (!smsConfig.isConfigured) {
      // Strictly never fake OTP verification when an SMS provider is absent.
      return NextResponse.json(
        {
          code: "SMS_PROVIDER_PENDING_INTEGRATION",
          status: "pending_integration",
          error:
            "Mobile OTP verification is pending SMS provider integration (Twilio / MSG91). Configure SMS_PROVIDER and credentials on the server to enable live SMS OTPs.",
        },
        { status: 503 }
      );
    }

    return NextResponse.json(
      {
        code: "SMS_DISPATCH_NOT_YET_IMPLEMENTED",
        status: "pending_integration",
        error: `SMS provider '${smsConfig.provider}' detected, but provider dispatch adapter must be wired to Supabase Phone Auth / Verify API in Phase 2.`,
      },
      { status: 501 }
    );
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
