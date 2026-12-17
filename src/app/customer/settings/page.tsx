import { getServerAuthContext } from "@/lib/auth/guards";
import { getServerSmsConfig } from "@/lib/env";
import { SettingsClient } from "@/components/customer/SettingsClient";

export default async function CustomerSettingsPage() {
  const authCtx = await getServerAuthContext();
  const smsConfig = getServerSmsConfig();
  return (
    <SettingsClient
      profile={authCtx?.profile ?? null}
      smsReady={smsConfig.isConfigured}
    />
  );
}
