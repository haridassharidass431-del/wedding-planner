import { NextResponse } from "next/server";
import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  vendorMediaRegisterSchema,
  vendorMediaUpdateSchema,
} from "@/lib/validation/marketplace";

async function getOwnVendorId(
  supabase: NonNullable<Awaited<ReturnType<typeof createSupabaseServerClient>>>,
  userId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("vendors")
    .select("id")
    .eq("owner_id", userId)
    .single();
  return data?.id ?? null;
}

export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ media: [] });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ media: [] });
  }

  const vendorId = await getOwnVendorId(supabase, ctx.userId);
  if (!vendorId) {
    return NextResponse.json({ media: [] });
  }

  const { data, error } = await supabase
    .from("vendor_media")
    .select("*")
    .eq("vendor_id", vendorId)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ media: data ?? [] });
}

export async function POST(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vendorMediaRegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid media metadata." },
        { status: 400 }
      );
    }

    if (!parsed.data.storagePath.startsWith(`${ctx.userId}/`)) {
      return NextResponse.json(
        { error: "Storage path must belong to authenticated vendor folder." },
        { status: 403 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const vendorId = await getOwnVendorId(supabase, ctx.userId);
    if (!vendorId) {
      return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
    }

    if (parsed.data.isCover) {
      await supabase
        .from("vendor_media")
        .update({ is_cover: false })
        .eq("vendor_id", vendorId);
    }

    const { data, error } = await supabase
      .from("vendor_media")
      .insert({
        vendor_id: vendorId,
        media_kind: parsed.data.mediaKind,
        storage_path: parsed.data.storagePath,
        public_url: parsed.data.publicUrl ?? null,
        caption_en: parsed.data.captionEn ?? null,
        caption_ta: parsed.data.captionTa ?? null,
        is_cover: parsed.data.isCover ?? false,
        moderation_status: "pending",
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Cover image is promoted to public vendors.cover_image_url only after Admin approval.

    return NextResponse.json({ ok: true, media: data }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function PATCH(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = vendorMediaUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid media update." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
    }

    const vendorId = await getOwnVendorId(supabase, ctx.userId);
    if (!vendorId) {
      return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
    }

    if (parsed.data.isCover) {
      await supabase
        .from("vendor_media")
        .update({ is_cover: false })
        .eq("vendor_id", vendorId);
    }

    const { data, error } = await supabase
      .from("vendor_media")
      .update({
        caption_en: parsed.data.captionEn ?? undefined,
        caption_ta: parsed.data.captionTa ?? undefined,
        is_cover: parsed.data.isCover ?? undefined,
      })
      .eq("id", parsed.data.mediaId)
      .eq("vendor_id", vendorId)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json(
        { error: error?.message ?? "Media item not found or forbidden." },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true, media: data });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ error: "Supabase is not configured." }, { status: 503 });
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const mediaId = searchParams.get("id");
  if (!mediaId) {
    return NextResponse.json({ error: "Media ID required." }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: "Database unavailable." }, { status: 503 });
  }

  const vendorId = await getOwnVendorId(supabase, ctx.userId);
  if (!vendorId) {
    return NextResponse.json({ error: "Vendor profile not found." }, { status: 404 });
  }

  const { data: deleted, error } = await supabase
    .from("vendor_media")
    .delete()
    .eq("id", mediaId)
    .eq("vendor_id", vendorId)
    .select("id, storage_path");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  if (!deleted || deleted.length === 0) {
    return NextResponse.json(
      { error: "Media item not found or forbidden." },
      { status: 404 }
    );
  }

  const storagePath = deleted[0]?.storage_path;
  if (storagePath) {
    await supabase.storage.from("vendor-media").remove([storagePath]);
  }

  return NextResponse.json({ ok: true });
}
