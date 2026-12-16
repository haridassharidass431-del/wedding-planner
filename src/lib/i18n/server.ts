import { cookies } from "next/headers";
import type { Locale } from "@/types/domain";

export async function getServerLocale(): Promise<Locale> {
  const cookieStore = await cookies();
  const value = cookieStore.get("haventra_lang")?.value;
  return value === "ta" ? "ta" : "en";
}
