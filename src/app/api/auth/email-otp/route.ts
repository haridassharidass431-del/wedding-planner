import { NextResponse } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { gmailOtpSchema } from "@/lib/validation/auth";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = gmailOtpSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message ?? "Invalid Gmail address.",
        },
        { status: 400 }
      );
    }

    if (!isSupabaseConfigured()) {
      return NextResponse.json(
        {
          code: "SUPABASE_NOT_CONFIGURED",
          error:
            "Supabase Auth environment variables are not configured yet. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to send live Gmail OTPs.",
        },
        { status: 503 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Unable to initialize authentication client." },
        { status: 503 }
      );
    }

    const { appUrl } = getPublicEnv();
    const safeNext =
      parsed.data.redirectTo &&
      parsed.data.redirectTo.startsWith("/") &&
      !parsed.data.redirectTo.startsWith("//")
        ? parsed.data.redirectTo
        : "/profile";

    const { error } = await supabase.auth.signInWithOtp({
      email: parsed.data.email,
      options: {
        emailRedirectTo: `${appUrl}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`,
      },
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      message: "Gmail OTP / verification link sent. Check your Gmail inbox.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
