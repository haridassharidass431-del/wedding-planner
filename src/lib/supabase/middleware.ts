import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { getPublicEnv, isSupabaseConfigured } from "@/lib/env";
import type { Database } from "@/types/database";

const PROTECTED_CUSTOMER_PREFIXES = [
  "/bookings",
  "/profile",
  "/customer/bookings",
  "/customer/favorites",
  "/customer/notifications",
  "/customer/support",
  "/customer/settings",
];
const PROTECTED_VENDOR_PREFIXES = ["/vendor"];
const PROTECTED_ADMIN_PREFIXES = ["/admin"];

function matchesPrefix(pathname: string, prefixes: string[]): boolean {
  return prefixes.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

export async function updateSessionAndGuardRoutes(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const pathname = request.nextUrl.pathname;
  const isAdminLogin = pathname === "/admin/login";
  const isAdminRoute =
    !isAdminLogin && matchesPrefix(pathname, PROTECTED_ADMIN_PREFIXES);

  const requiresAuth =
    matchesPrefix(pathname, PROTECTED_CUSTOMER_PREFIXES) ||
    matchesPrefix(pathname, PROTECTED_VENDOR_PREFIXES) ||
    isAdminRoute;

  if (!isSupabaseConfigured()) {
    return response;
  }

  const { supabaseUrl, supabaseAnonKey } = getPublicEnv();

  const supabase = createServerClient<Database>(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        response = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (requiresAuth && !user) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = isAdminRoute ? "/admin/login" : "/login";
    if (!isAdminRoute) {
      loginUrl.searchParams.set("redirectTo", pathname);
    }
    return NextResponse.redirect(loginUrl);
  }

  if (user && isAdminRoute) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_active")
      .eq("id", user.id)
      .single();

    const allowed =
      profile?.is_active &&
      (profile.role === "admin" || profile.role === "staff");

    if (!allowed) {
      const homeUrl = request.nextUrl.clone();
      homeUrl.pathname = "/";
      homeUrl.searchParams.set("error", "forbidden");
      return NextResponse.redirect(homeUrl);
    }
  }

  if (user && pathname === "/vendor") {
    const { data: vendor } = await supabase
      .from("vendors")
      .select("id")
      .eq("owner_id", user.id)
      .single();

    if (!vendor) {
      const regUrl = request.nextUrl.clone();
      regUrl.pathname = "/vendor/register";
      return NextResponse.redirect(regUrl);
    }
  }

  return response;
}
