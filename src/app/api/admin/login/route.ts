import { NextResponse } from "next/server";
import { z } from "zod";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const adminSignInSchema = z.object({
  email: z.string().trim().toLowerCase().email("Valid Admin email required."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(128),
});

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase environment variables are not configured." },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = adminSignInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid Admin credentials." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Auth service unavailable." }, { status: 503 });
    }

    const { data: authData, error: authErr } =
      await supabase.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

    if (authErr || !authData.user) {
      return NextResponse.json(
        { error: authErr?.message ?? "Invalid administrator credentials." },
        { status: 401 }
      );
    }

    // Strict server-side role verification before allowing admin portal entry
    const { data: profile, error: profErr } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", authData.user.id)
      .single();

    const isAuthorizedRole =
      Boolean(profile?.is_active) &&
      (profile?.role === "admin" || profile?.role === "staff");

    if (profErr || !isAuthorizedRole) {
      await supabase.auth.signOut();
      return NextResponse.json(
        {
          error:
            "403 Forbidden: Only active HAVENTRA Admin or authorized Staff accounts can sign in here.",
        },
        { status: 403 }
      );
    }

    // Check if TOTP MFA factor is enrolled and requires AAL2 step-up verification
    const [{ data: factors }, { data: aal }] = await Promise.all([
      supabase.auth.mfa.listFactors(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    ]);

    const verifiedTotp = factors?.totp?.find((f) => f.status === "verified");
    const mfaRequired = Boolean(
      verifiedTotp && aal?.nextLevel === "aal2" && aal?.currentLevel !== "aal2"
    );

    return NextResponse.json({
      ok: true,
      role: profile.role,
      mfaRequired,
      factorId: verifiedTotp?.id ?? null,
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
