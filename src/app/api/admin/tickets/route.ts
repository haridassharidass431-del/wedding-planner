import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminTicketReplySchema } from "@/lib/validation/marketplace";

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!hasRole(ctx, ["admin", "staff"])) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminTicketReplySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid ticket response." },
        { status: 400 }
      );
    }

    const { data, error } = await adminClient
      .from("support_tickets")
      .update({
        status: parsed.data.status,
        admin_response: parsed.data.adminResponse,
        resolved_by: ctx?.userId ?? null,
      })
      .eq("id", parsed.data.ticketId)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Ticket not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, ticket: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
