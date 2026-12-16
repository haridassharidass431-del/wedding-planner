import { notFound } from "next/navigation";
import { SHOWCASE_SERVICES, SHOWCASE_VENDORS } from "@/data/catalogPreview";
import { getServerAuthContext, isDualVerified } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { VendorProfileClient } from "@/components/customer/VendorProfileClient";
import type { VendorServiceItem, VendorSummary } from "@/types/domain";

export default async function VendorDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  let vendor: VendorSummary | undefined;
  let services: VendorServiceItem[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const { data } = await supabase
        .from("vendors")
        .select("*")
        .eq("slug", slug)
        .eq("approval_status", "approved")
        .single();

      if (data) {
        vendor = data;
        const { data: srvData } = await supabase
          .from("services")
          .select("*")
          .eq("vendor_id", data.id)
          .eq("is_active", true);
        services = srvData ?? [];
      }
    }
  }

  if (!vendor) {
    vendor = SHOWCASE_VENDORS.find((v) => v.slug === slug);
    services = SHOWCASE_SERVICES[slug] ?? [];
  }

  if (!vendor) {
    notFound();
  }

  const authCtx = await getServerAuthContext();

  return (
    <VendorProfileClient
      vendor={vendor}
      services={services}
      isAuthenticated={Boolean(authCtx)}
      isDualVerified={isDualVerified(authCtx)}
    />
  );
}
