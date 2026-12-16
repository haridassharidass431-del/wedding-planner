import crypto from "crypto";
import { NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

/**
 * Server-side payment verification webhook (HMAC-SHA256 signature verification).
 * Requires PAYMENT_WEBHOOK_SECRET and SUPABASE_SERVICE_ROLE_KEY in environment.
 */
export async function POST(request: Request) {
  const webhookSecret = process.env.PAYMENT_WEBHOOK_SECRET ?? "";
  if (!webhookSecret) {
    return NextResponse.json(
      {
        code: "PAYMENT_GATEWAY_PENDING_INTEGRATION",
        error:
          "PAYMENT_WEBHOOK_SECRET is not configured. Payment webhook verification cannot be bypassed.",
      },
      { status: 503 }
    );
  }

  const signature = request.headers.get("x-haventra-signature") ?? "";
  if (!signature) {
    return NextResponse.json({ error: "Missing webhook signature." }, { status: 401 });
  }

  const rawBody = await request.text();
  const expectedSig = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expectedSig);
  if (
    sigBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(sigBuffer, expectedBuffer)
  ) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json(
      { error: "Server-only Supabase admin client unavailable." },
      { status: 503 }
    );
  }

  try {
    const payload = JSON.parse(rawBody) as {
      gatewayOrderId?: string;
      gatewayPaymentId?: string;
      status?: "authorized" | "captured" | "failed" | "refunded";
    };

    if (!payload.gatewayOrderId || !payload.status) {
      return NextResponse.json({ error: "Malformed webhook payload." }, { status: 400 });
    }

    const { data: payment, error } = await adminClient
      .from("payments")
      .update({
        gateway_payment_id: payload.gatewayPaymentId ?? null,
        status: payload.status,
        verified_via_webhook: true,
        paid_at:
          payload.status === "captured" ? new Date().toISOString() : null,
      })
      .eq("gateway_order_id", payload.gatewayOrderId)
      .select("id, booking_id, amount_inr")
      .single();

    if (error || !payment) {
      return NextResponse.json({ error: "Payment order not found." }, { status: 404 });
    }

    await adminClient.from("transactions").insert({
      payment_id: payment.id,
      booking_id: payment.booking_id,
      tx_type: payload.status === "refunded" ? "refund" : "charge",
      amount_inr: payment.amount_inr,
      status: payload.status === "captured" ? "settled" : "pending",
      external_ref: payload.gatewayPaymentId ?? payload.gatewayOrderId,
      metadata: { verified_via_webhook: true },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }
}
