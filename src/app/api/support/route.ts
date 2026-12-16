import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { supportTicketSchema } from "@/lib/validation/marketplace";

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ tickets: [] });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ tickets: [] });
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ tickets: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json(
      { error: "Supabase is not configured." },
      { status: 503 }
    );
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json(
      { error: "Sign in to submit a support ticket." },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const parsed = supportTicketSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid support message." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const { data, error } = await supabase
      .from("support_tickets")
      .insert({
        user_id: ctx.userId,
        role_context: parsed.data.roleContext,
        subject: parsed.data.subject,
        message: parsed.data.message,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, ticket: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
