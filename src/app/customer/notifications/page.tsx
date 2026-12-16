import { getServerAuthContext } from "@/lib/auth/guards";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { NotificationsClient } from "@/components/customer/NotificationsClient";
import type { NotificationItem } from "@/types/domain";

export default async function CustomerNotificationsPage() {
  let notifications: NotificationItem[] = [];

  if (isSupabaseConfigured()) {
    const authCtx = await getServerAuthContext();
    const supabase = await createSupabaseServerClient();
    if (authCtx && supabase) {
      const { data } = await supabase
        .from("notifications")
        .select("*")
        .eq("user_id", authCtx.userId)
        .order("created_at", { ascending: false })
        .limit(50);
      notifications = data ?? [];
    }
  }

  return <NotificationsClient notifications={notifications} />;
}
