import { getServerAuthContext } from "@/lib/auth/guards";
import { SettingsClient } from "@/components/customer/SettingsClient";

export default async function CustomerSettingsPage() {
  const authCtx = await getServerAuthContext();
  return <SettingsClient profile={authCtx?.profile ?? null} />;
}
