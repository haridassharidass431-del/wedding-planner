import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { SupportClient } from "@/components/customer/SupportClient";
import type { SupportTicketItem } from "@/types/domain";

export default async function CustomerSupportPage() {
  let tickets: SupportTicketItem[] = [];

  if (isSupabaseConfigured()) {
    const authCtx = await getServerAuthContext();
    const supabase = await createSupabaseServerClient();
    if (authCtx && supabase) {
      const { data } = await supabase
        .from("support_tickets")
        .select("*")
        .eq("user_id", authCtx.userId)
        .order("created_at", { ascending: false });
      tickets = data ?? [];
    }
  }

  return <SupportClient tickets={tickets} roleContext="customer" />;
}
