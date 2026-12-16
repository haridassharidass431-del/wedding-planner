-- =============================================================================
-- HAVENTRA Migration 0002: Row Level Security (RLS) & Authorization Helpers
-- =============================================================================

-- Helper: get current authenticated user's role safely
create or replace function public.current_user_role()
returns public.user_role
language sql
stable
security definer
set search_path = public
as $$
  select role from public.profiles where id = auth.uid();
$$;

-- Helper: check if caller is admin or staff with a named permission
create or replace function public.has_staff_permission(permission_name text)
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_role public.user_role;
  v_allowed boolean := false;
begin
  if auth.uid() is null then
    return false;
  end if;

  select role into v_role from public.profiles where id = auth.uid() and is_active = true;

  if v_role = 'admin' then
    return true;
  end if;

  if v_role <> 'staff' then
    return false;
  end if;

  select case permission_name
    when 'can_approve_vendors' then sp.can_approve_vendors
    when 'can_manage_customers' then sp.can_manage_customers
    when 'can_manage_bookings' then sp.can_manage_bookings
    when 'can_view_activity_logs' then sp.can_view_activity_logs
    when 'can_manage_staff' then sp.can_manage_staff
    else false
  end
  into v_allowed
  from public.staff_permissions sp
  where sp.staff_user_id = auth.uid();

  return coalesce(v_allowed, false);
end;
$$;

-- Helper: check if authenticated customer has BOTH Gmail and Mobile OTP verified
create or replace function public.is_dual_verified_customer()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and is_active = true
      and email_verified = true
      and mobile_verified = true
  );
$$;

-- Enable RLS on all tables
alter table public.profiles enable row level security;
alter table public.staff_permissions enable row level security;
alter table public.vendors enable row level security;
alter table public.services enable row level security;
alter table public.vendor_media enable row level security;
alter table public.reels enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.activity_logs enable row level security;

-- -----------------------------------------------------------------------------
-- PROFILES POLICIES
-- -----------------------------------------------------------------------------
create policy "profiles_select_own_or_admin"
  on public.profiles for select
  to authenticated
  using (
    id = auth.uid()
    or public.has_staff_permission('can_manage_customers')
    or public.current_user_role() = 'admin'
  );

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using (id = auth.uid() or public.current_user_role() = 'admin')
  with check (id = auth.uid() or public.current_user_role() = 'admin');

-- -----------------------------------------------------------------------------
-- STAFF PERMISSIONS POLICIES
-- -----------------------------------------------------------------------------
create policy "staff_permissions_select_self_or_admin"
  on public.staff_permissions for select
  to authenticated
  using (
    staff_user_id = auth.uid()
    or public.has_staff_permission('can_manage_staff')
  );

create policy "staff_permissions_admin_manage"
  on public.staff_permissions for all
  to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- -----------------------------------------------------------------------------
-- VENDORS POLICIES
-- -----------------------------------------------------------------------------
create policy "vendors_public_read_approved"
  on public.vendors for select
  to anon, authenticated
  using (
    approval_status = 'approved'
    or owner_id = auth.uid()
    or public.has_staff_permission('can_approve_vendors')
  );

create policy "vendors_insert_owner"
  on public.vendors for insert
  to authenticated
  with check (
    owner_id = auth.uid()
    and approval_status = 'pending'
  );

create policy "vendors_update_owner_or_approver"
  on public.vendors for update
  to authenticated
  using (
    owner_id = auth.uid()
    or public.has_staff_permission('can_approve_vendors')
  )
  with check (
    owner_id = auth.uid()
    or public.has_staff_permission('can_approve_vendors')
  );

-- -----------------------------------------------------------------------------
-- SERVICES POLICIES
-- -----------------------------------------------------------------------------
create policy "services_public_read_approved_vendor"
  on public.services for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = services.vendor_id
        and (
          (v.approval_status = 'approved' and services.is_active = true)
          or v.owner_id = auth.uid()
          or public.has_staff_permission('can_approve_vendors')
        )
    )
  );

create policy "services_owner_manage"
  on public.services for all
  to authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = services.vendor_id and v.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.vendors v
      where v.id = services.vendor_id and v.owner_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- VENDOR MEDIA POLICIES
-- -----------------------------------------------------------------------------
create policy "vendor_media_public_read"
  on public.vendor_media for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = vendor_media.vendor_id
        and (
          v.approval_status = 'approved'
          or v.owner_id = auth.uid()
          or public.has_staff_permission('can_approve_vendors')
        )
    )
  );

create policy "vendor_media_owner_manage"
  on public.vendor_media for all
  to authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = vendor_media.vendor_id and v.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.vendors v
      where v.id = vendor_media.vendor_id and v.owner_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- REELS POLICIES
-- -----------------------------------------------------------------------------
create policy "reels_public_read"
  on public.reels for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = reels.vendor_id
        and (
          (v.approval_status = 'approved' and reels.is_published = true)
          or v.owner_id = auth.uid()
          or public.has_staff_permission('can_approve_vendors')
        )
    )
  );

create policy "reels_owner_manage"
  on public.reels for all
  to authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = reels.vendor_id and v.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.vendors v
      where v.id = reels.vendor_id and v.owner_id = auth.uid()
    )
  );

-- -----------------------------------------------------------------------------
-- BOOKINGS POLICIES
-- -----------------------------------------------------------------------------
create policy "bookings_select_involved_or_admin"
  on public.bookings for select
  to authenticated
  using (
    customer_id = auth.uid()
    or exists (
      select 1 from public.vendors v
      where v.id = bookings.vendor_id and v.owner_id = auth.uid()
    )
    or public.has_staff_permission('can_manage_bookings')
  );

create policy "bookings_insert_dual_verified_customer"
  on public.bookings for insert
  to authenticated
  with check (
    customer_id = auth.uid()
    and public.is_dual_verified_customer()
    and status = 'pending'
    and exists (
      select 1 from public.vendors v
      where v.id = bookings.vendor_id and v.approval_status = 'approved'
    )
  );

create policy "bookings_update_customer_vendor_or_admin"
  on public.bookings for update
  to authenticated
  using (
    customer_id = auth.uid()
    or exists (
      select 1 from public.vendors v
      where v.id = bookings.vendor_id and v.owner_id = auth.uid()
    )
    or public.has_staff_permission('can_manage_bookings')
  )
  with check (
    customer_id = auth.uid()
    or exists (
      select 1 from public.vendors v
      where v.id = bookings.vendor_id and v.owner_id = auth.uid()
    )
    or public.has_staff_permission('can_manage_bookings')
  );

-- -----------------------------------------------------------------------------
-- REVIEWS POLICIES
-- -----------------------------------------------------------------------------
create policy "reviews_public_read"
  on public.reviews for select
  to anon, authenticated
  using (
    is_published = true
    or customer_id = auth.uid()
    or public.current_user_role() = 'admin'
  );

create policy "reviews_insert_completed_booking_customer"
  on public.reviews for insert
  to authenticated
  with check (
    customer_id = auth.uid()
    and exists (
      select 1 from public.bookings b
      where b.id = reviews.booking_id
        and b.customer_id = auth.uid()
        and b.vendor_id = reviews.vendor_id
        and b.status = 'completed'
    )
  );

create policy "reviews_vendor_reply_update"
  on public.reviews for update
  to authenticated
  using (
    customer_id = auth.uid()
    or exists (
      select 1 from public.vendors v
      where v.id = reviews.vendor_id and v.owner_id = auth.uid()
    )
    or public.current_user_role() = 'admin'
  );

-- -----------------------------------------------------------------------------
-- ACTIVITY LOGS POLICIES
-- -----------------------------------------------------------------------------
create policy "activity_logs_admin_or_permitted_staff"
  on public.activity_logs for select
  to authenticated
  using (public.has_staff_permission('can_view_activity_logs'));

create policy "activity_logs_insert_authenticated"
  on public.activity_logs for insert
  to authenticated
  with check (actor_id = auth.uid());
