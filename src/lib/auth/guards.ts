import "server-only";
import { isSupabaseConfigured } from "@/lib/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import type {
  AccountSessionSummary,
  StaffPermissionSet,
  UserProfile,
  UserRole,
} from "@/types/domain";

export interface AuthenticatedContext {
  userId: string;
  profile: UserProfile;
  staffPermissions: StaffPermissionSet | null;
}

export async function getServerAuthContext(): Promise<AuthenticatedContext | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile || !profile.is_active) {
    return null;
  }

  let staffPermissions: StaffPermissionSet | null = null;
  if (profile.role === "staff") {
    const { data: perms } = await supabase
      .from("staff_permissions")
      .select(
        "can_approve_vendors, can_manage_customers, can_manage_bookings, can_view_activity_logs, can_manage_staff"
      )
      .eq("staff_user_id", user.id)
      .single();

    staffPermissions = perms ?? {
      can_approve_vendors: false,
      can_manage_customers: false,
      can_manage_bookings: false,
      can_view_activity_logs: false,
      can_manage_staff: false,
    };
  }

  return {
    userId: user.id,
    profile: {
      ...profile,
      active_mode: profile.active_mode ?? "customer",
    },
    staffPermissions,
  };
}

export async function getAccountSessionSummary(): Promise<AccountSessionSummary> {
  if (!isSupabaseConfigured()) {
    return {
      isAuthenticated: false,
      userId: null,
      fullName: null,
      email: null,
      role: null,
      activeMode: "customer",
      emailVerified: false,
      mobileVerified: false,
      vendorId: null,
      vendorStatus: "none",
      vendorSlug: null,
      vendorName: null,
    };
  }

  const ctx = await getServerAuthContext();
  if (!ctx) {
    return {
      isAuthenticated: false,
      userId: null,
      fullName: null,
      email: null,
      role: null,
      activeMode: "customer",
      emailVerified: false,
      mobileVerified: false,
      vendorId: null,
      vendorStatus: "none",
      vendorSlug: null,
      vendorName: null,
    };
  }

  const supabase = await createSupabaseServerClient();
  let vendorId: string | null = null;
  let vendorStatus: AccountSessionSummary["vendorStatus"] = "none";
  let vendorSlug: string | null = null;
  let vendorName: string | null = null;

  if (supabase) {
    const { data: vendor } = await supabase
      .from("vendors")
      .select("id, slug, business_name_en, approval_status")
      .eq("owner_id", ctx.userId)
      .single();

    if (vendor) {
      vendorId = vendor.id;
      vendorStatus = vendor.approval_status;
      vendorSlug = vendor.slug;
      vendorName = vendor.business_name_en;
    }
  }

  const safeMode =
    ctx.profile.active_mode === "vendor" && vendorStatus === "approved"
      ? "vendor"
      : "customer";

  return {
    isAuthenticated: true,
    userId: ctx.userId,
    fullName: ctx.profile.full_name,
    email: ctx.profile.email,
    role: ctx.profile.role,
    activeMode: safeMode,
    emailVerified: ctx.profile.email_verified,
    mobileVerified: ctx.profile.mobile_verified,
    vendorId,
    vendorStatus,
    vendorSlug,
    vendorName,
  };
}

export function hasRole(
  ctx: AuthenticatedContext | null,
  allowedRoles: UserRole[]
): boolean {
  if (!ctx) return false;
  return allowedRoles.includes(ctx.profile.role);
}

export function isDualVerified(ctx: AuthenticatedContext | null): boolean {
  if (!ctx) return false;
  return ctx.profile.email_verified && ctx.profile.mobile_verified;
}

export function hasStaffPermission(
  ctx: AuthenticatedContext | null,
  permission: keyof StaffPermissionSet
): boolean {
  if (!ctx) return false;
  if (ctx.profile.role === "admin") return true;
  if (ctx.profile.role !== "staff" || !ctx.staffPermissions) return false;
  return ctx.staffPermissions[permission];
}
