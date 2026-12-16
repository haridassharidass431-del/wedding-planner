import { getServerSmsConfig, isSupabaseConfigured } from "@/lib/env";
import { LoginClient } from "@/components/auth/LoginClient";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string }>;
}) {
  const params = await searchParams;
  const supabaseReady = isSupabaseConfigured();
  const smsConfig = getServerSmsConfig();
  const redirectTo =
    params.redirectTo && params.redirectTo.startsWith("/")
      ? params.redirectTo
      : "/profile";

  return (
    <LoginClient
      supabaseReady={supabaseReady}
      smsReady={smsConfig.isConfigured}
      smsProvider={smsConfig.provider}
      redirectTo={redirectTo}
    />
  );
}
