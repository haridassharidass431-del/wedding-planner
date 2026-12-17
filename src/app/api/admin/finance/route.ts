import { NextResponse } from "next/server";
import { getServerAuthContext, hasRole } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminFinanceActionSchema } from "@/lib/validation/admin";

/**
 * Financial governance actions:
 * - Settle or waive commissions
 * - Approve / process / reject refunds
 * - Update vendor subscription status
 * NOTE: Payment capture / verified_via_webhook can ONLY happen via HMAC-signed POST /api/payments/webhook.
 */
export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!hasRole(ctx, ["admin"])) {
    return NextResponse.json({ error: "Admin role required." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  try {
    const body = await request.json();
    const parsed = adminFinanceActionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid financial update." },
        { status: 400 }
      );
    }

    if (parsed.data.entity === "commission") {
      const { data, error } = await adminClient
        .from("commissions")
        .update({ settlement_status: parsed.data.settlementStatus })
        .eq("id", parsed.data.id)
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json({ error: "Commission record not found." }, { status: 404 });
      }

      await adminClient.from("activity_logs").insert({
        actor_id: ctx?.userId ?? null,
        actor_role: "admin",
        action: `commission_${parsed.data.settlementStatus}`,
        entity_type: "commissions",
        entity_id: data.id,
      });

      return NextResponse.json({ ok: true, commission: data });
    }

    if (parsed.data.entity === "refund") {
      const { data, error } = await adminClient
        .from("refunds")
        .update({
          status: parsed.data.status,
          processed_by: ctx?.userId ?? null,
        })
        .eq("id", parsed.data.id)
        .select("*")
        .single();

      if (error || !data) {
        return NextResponse.json({ error: "Refund record not found." }, { status: 404 });
      }

      await adminClient.from("activity_logs").insert({
        actor_id: ctx?.userId ?? null,
        actor_role: "admin",
        action: `refund_${parsed.data.status}`,
        entity_type: "refunds",
        entity_id: data.id,
      });

      return NextResponse.json({ ok: true, refund: data });
    }

    const { data, error } = await adminClient
      .from("subscriptions")
      .update({
        status: parsed.data.status,
        plan_code: parsed.data.planCode ?? undefined,
      })
      .eq("id", parsed.data.id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Subscription record not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx?.userId ?? null,
      actor_role: "admin",
      action: `subscription_${parsed.data.status}`,
      entity_type: "subscriptions",
      entity_id: data.id,
    });

    return NextResponse.json({ ok: true, subscription: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
