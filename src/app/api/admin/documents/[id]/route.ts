import { NextResponse } from "next/server";
import { getServerAuthContext, hasStaffPermission } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { adminDocumentModerationSchema } from "@/lib/validation/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || !hasStaffPermission(ctx, "can_approve_vendors")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  const { id } = await context.params;
  const { data: doc, error } = await adminClient
    .from("vendor_verifications")
    .select("id, storage_path")
    .eq("id", id)
    .single();

  if (error || !doc) {
    return NextResponse.json({ error: "Verification document not found." }, { status: 404 });
  }

  const { data: signed, error: signErr } = await adminClient.storage
    .from("vendor-documents")
    .createSignedUrl(doc.storage_path, 300);

  if (signErr || !signed?.signedUrl) {
    return NextResponse.json(
      { error: signErr?.message ?? "Unable to sign document URL." },
      { status: 500 }
    );
  }

  return NextResponse.json({ signedUrl: signed.signedUrl });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx || !hasStaffPermission(ctx, "can_approve_vendors")) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const adminClient = createSupabaseAdminClient();
  if (!adminClient) {
    return NextResponse.json({ error: "Service role client unavailable." }, { status: 503 });
  }

  const { id } = await context.params;
  try {
    const body = await request.json();
    const parsed = adminDocumentModerationSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid verification decision." }, { status: 400 });
    }

    const { data: doc, error } = await adminClient
      .from("vendor_verifications")
      .update({
        verification_status: parsed.data.verificationStatus,
        reviewed_by: ctx.userId,
        reviewed_at: new Date().toISOString(),
        reviewer_notes:
          parsed.data.verificationStatus === "rejected"
            ? parsed.data.reviewerNotes ?? "Document unclear or invalid"
            : parsed.data.reviewerNotes ?? null,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !doc) {
      return NextResponse.json({ error: "Verification document not found." }, { status: 404 });
    }

    await adminClient.from("activity_logs").insert({
      actor_id: ctx.userId,
      actor_role: ctx.profile.role,
      action: `vendor_doc_${parsed.data.verificationStatus}`,
      entity_type: "vendor_verifications",
      entity_id: doc.id,
      metadata: { vendor_id: doc.vendor_id, document_type: doc.document_type },
    });

    return NextResponse.json({ ok: true, verification: doc });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
