import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { accountModeSwitchSchema } from "@/lib/validation/marketplace";

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Authentication required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = accountModeSwitchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid mode." }, { status: 400 });
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    if (parsed.data.mode === "vendor") {
      const { data: vendor } = await supabase
        .from("vendors")
        .select("id, approval_status")
        .eq("owner_id", ctx.userId)
        .single();

      if (!vendor || vendor.approval_status !== "approved") {
        return NextResponse.json(
          {
            code: "VENDOR_APPROVAL_REQUIRED",
            error:
              "An approved HAVENTRA vendor account is required before switching to Vendor Mode.",
          },
          { status: 403 }
        );
      }
    }

    const { error } = await supabase
      .from("profiles")
      .update({ active_mode: parsed.data.mode })
      .eq("id", ctx.userId);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      activeMode: parsed.data.mode,
      redirectTo: parsed.data.mode === "vendor" ? "/vendor" : "/customer",
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
