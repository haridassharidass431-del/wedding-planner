import { NextResponse } from "next/server";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { passwordSignInSchema } from "@/lib/validation/marketplace";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      {
        code: "SUPABASE_NOT_CONFIGURED",
        error:
          "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const body = await request.json();
    const parsed = passwordSignInSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid credentials." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Auth client unavailable." }, { status: 503 });
    }

    if (parsed.data.action === "signup") {
      const { appUrl } = getPublicEnv();
      const { data, error } = await supabase.auth.signUp({
        email: parsed.data.email,
        password: parsed.data.password,
        options: {
          emailRedirectTo: `${appUrl}/auth/callback?next=/customer`,
          data: {
            full_name: parsed.data.fullName ?? "",
            district: parsed.data.district ?? "thiruvarur",
            // Role is never accepted from client; DB trigger always sets 'customer'
          },
        },
      });

      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }

      return NextResponse.json({
        ok: true,
        requiresEmailConfirmation: !data.session,
        message: data.session
          ? "Account created and signed in."
          : "Account created. Check your email inbox to confirm your address before signing in.",
      });
    }

    const { error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    return NextResponse.json({ ok: true, message: "Signed in successfully." });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
