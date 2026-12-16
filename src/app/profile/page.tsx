import { getServerAuthContext } from "@/lib/auth/guards";
import { getServerSmsConfig, isSupabaseConfigured } from "@/lib/env";
import { ProfileClient } from "@/components/customer/ProfileClient";

export default async function ProfilePage() {
  const supabaseReady = isSupabaseConfigured();
  const smsConfig = getServerSmsConfig();
  const authCtx = await getServerAuthContext();

  return (
    <ProfileClient
      profile={authCtx?.profile ?? null}
      smsReady={smsConfig.isConfigured}
      supabaseReady={supabaseReady}
    />
  );
}
