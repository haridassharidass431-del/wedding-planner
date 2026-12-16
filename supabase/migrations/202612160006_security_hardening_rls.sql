-- =============================================================================
-- HAVENTRA Migration 0006: Security Hardening, Granular RLS & Integrity Guards
-- =============================================================================

-- 1. Harden Profile Updates:
--    - Non-admins cannot escalate role, verified flags, or active status.
--    - Switching active_mode to 'vendor' is only permitted if user owns an 'approved' vendor.
create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role public.user_role;
  v_has_approved_vendor boolean := false;
begin
  if auth.uid() is null then
    return new;
  end if;

  select role into v_caller_role from public.profiles where id = auth.uid();

  if v_caller_role <> 'admin' then
    new.role := old.role;
    new.email_verified := old.email_verified;
    new.mobile_verified := old.mobile_verified;
    new.is_active := old.is_active;
  end if;

  if new.active_mode = 'vendor' and new.active_mode is distinct from old.active_mode then
    select exists (
      select 1 from public.vendors v
      where v.owner_id = new.id and v.approval_status = 'approved'
    ) into v_has_approved_vendor;

    if not v_has_approved_vendor and v_caller_role <> 'admin' then
      raise exception 'Approved vendor account is required to enter Vendor Mode';
    end if;
  end if;

  return new;
end;
$$;

-- 2. Harden Review Updates: Vendors can ONLY update vendor_reply, never customer ratings/comments
create or replace function public.guard_review_update_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.current_user_role() = 'admin' then
    return new;
  end if;

  if auth.uid() <> old.customer_id then
    -- Vendor replying to review
    new.booking_id := old.booking_id;
    new.customer_id := old.customer_id;
    new.vendor_id := old.vendor_id;
    new.rating := old.rating;
    new.comment_en := old.comment_en;
    new.comment_ta := old.comment_ta;
    new.is_published := old.is_published;
  else
    -- Customer updating their own review cannot alter vendor_reply or linkage
    new.booking_id := old.booking_id;
    new.customer_id := old.customer_id;
    new.vendor_id := old.vendor_id;
    new.vendor_reply := old.vendor_reply;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_review_update on public.reviews;
create trigger trg_guard_review_update
  before update on public.reviews
  for each row execute function public.guard_review_update_columns();

-- 3. Harden Booking Updates: Prevent direct client tampering of immutable amounts/IDs
create or replace function public.guard_booking_integrity_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.has_staff_permission('can_manage_bookings') then
    return new;
  end if;

  new.booking_reference := old.booking_reference;
  new.customer_id := old.customer_id;
  new.vendor_id := old.vendor_id;
  new.service_id := old.service_id;
  new.total_amount_inr := old.total_amount_inr;

  -- Customer can only cancel their own booking
  if auth.uid() = old.customer_id and not exists (
    select 1 from public.vendors v where v.id = old.vendor_id and v.owner_id = auth.uid()
  ) then
    if new.status <> 'cancelled' then
      raise exception 'Customers may only cancel bookings';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_booking_integrity on public.bookings;
create trigger trg_guard_booking_integrity
  before update on public.bookings
  for each row execute function public.guard_booking_integrity_columns();

-- 4. Enable RLS on all Phase 3 Tables
alter table public.customer_profiles enable row level security;
alter table public.vendor_verifications enable row level security;
alter table public.event_categories enable row level security;
alter table public.service_categories enable row level security;
alter table public.service_packages enable row level security;
alter table public.vendor_availability enable row level security;
alter table public.booking_items enable row level security;
alter table public.booking_status_history enable row level security;
alter table public.payments enable row level security;
alter table public.transactions enable row level security;
alter table public.refunds enable row level security;
alter table public.commissions enable row level security;
alter table public.favorites enable row level security;
alter table public.notifications enable row level security;
alter table public.subscriptions enable row level security;
alter table public.support_tickets enable row level security;
alter table public.platform_settings enable row level security;

-- -----------------------------------------------------------------------------
-- CUSTOMER PROFILES POLICIES (Separate SELECT, INSERT, UPDATE, DELETE)
-- -----------------------------------------------------------------------------
create policy "customer_profiles_select"
  on public.customer_profiles for select to authenticated
  using (user_id = auth.uid() or public.has_staff_permission('can_manage_customers'));

create policy "customer_profiles_insert"
  on public.customer_profiles for insert to authenticated
  with check (user_id = auth.uid());

create policy "customer_profiles_update"
  on public.customer_profiles for update to authenticated
  using (user_id = auth.uid() or public.has_staff_permission('can_manage_customers'))
  with check (user_id = auth.uid() or public.has_staff_permission('can_manage_customers'));

create policy "customer_profiles_delete"
  on public.customer_profiles for delete to authenticated
  using (public.current_user_role() = 'admin');

-- -----------------------------------------------------------------------------
-- VENDOR VERIFICATIONS POLICIES
-- -----------------------------------------------------------------------------
create policy "vendor_verifications_select"
  on public.vendor_verifications for select to authenticated
  using (
    exists (select 1 from public.vendors v where v.id = vendor_verifications.vendor_id and v.owner_id = auth.uid())
    or public.has_staff_permission('can_approve_vendors')
  );

create policy "vendor_verifications_insert"
  on public.vendor_verifications for insert to authenticated
  with check (
    verification_status = 'pending'
    and exists (select 1 from public.vendors v where v.id = vendor_verifications.vendor_id and v.owner_id = auth.uid())
  );

create policy "vendor_verifications_update"
  on public.vendor_verifications for update to authenticated
  using (public.has_staff_permission('can_approve_vendors'))
  with check (public.has_staff_permission('can_approve_vendors'));

create policy "vendor_verifications_delete"
  on public.vendor_verifications for delete to authenticated
  using (public.current_user_role() = 'admin');

-- -----------------------------------------------------------------------------
-- EVENT & SERVICE CATEGORIES POLICIES (Public Read, Admin Write)
-- -----------------------------------------------------------------------------
create policy "event_categories_select"
  on public.event_categories for select to anon, authenticated
  using (is_active = true or public.current_user_role() = 'admin');

create policy "event_categories_insert"
  on public.event_categories for insert to authenticated
  with check (public.current_user_role() = 'admin');

create policy "event_categories_update"
  on public.event_categories for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "event_categories_delete"
  on public.event_categories for delete to authenticated
  using (public.current_user_role() = 'admin');

create policy "service_categories_select"
  on public.service_categories for select to anon, authenticated
  using (is_active = true or public.current_user_role() = 'admin');

create policy "service_categories_insert"
  on public.service_categories for insert to authenticated
  with check (public.current_user_role() = 'admin');

create policy "service_categories_update"
  on public.service_categories for update to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

create policy "service_categories_delete"
  on public.service_categories for delete to authenticated
  using (public.current_user_role() = 'admin');

-- -----------------------------------------------------------------------------
-- SERVICE PACKAGES & AVAILABILITY POLICIES
-- -----------------------------------------------------------------------------
create policy "service_packages_select"
  on public.service_packages for select to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = service_packages.vendor_id
        and ((v.approval_status = 'approved' and service_packages.is_active = true) or v.owner_id = auth.uid() or public.has_staff_permission('can_approve_vendors'))
    )
  );

create policy "service_packages_insert"
  on public.service_packages for insert to authenticated
  with check (exists (select 1 from public.vendors v where v.id = service_packages.vendor_id and v.owner_id = auth.uid()));

create policy "service_packages_update"
  on public.service_packages for update to authenticated
  using (exists (select 1 from public.vendors v where v.id = service_packages.vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from public.vendors v where v.id = service_packages.vendor_id and v.owner_id = auth.uid()));

create policy "service_packages_delete"
  on public.service_packages for delete to authenticated
  using (exists (select 1 from public.vendors v where v.id = service_packages.vendor_id and v.owner_id = auth.uid()));

create policy "vendor_availability_select"
  on public.vendor_availability for select to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = vendor_availability.vendor_id
        and (v.approval_status = 'approved' or v.owner_id = auth.uid() or public.has_staff_permission('can_approve_vendors'))
    )
  );

create policy "vendor_availability_insert"
  on public.vendor_availability for insert to authenticated
  with check (exists (select 1 from public.vendors v where v.id = vendor_availability.vendor_id and v.owner_id = auth.uid()));

create policy "vendor_availability_update"
  on public.vendor_availability for update to authenticated
  using (exists (select 1 from public.vendors v where v.id = vendor_availability.vendor_id and v.owner_id = auth.uid()))
  with check (exists (select 1 from public.vendors v where v.id = vendor_availability.vendor_id and v.owner_id = auth.uid()));

create policy "vendor_availability_delete"
  on public.vendor_availability for delete to authenticated
  using (exists (select 1 from public.vendors v where v.id = vendor_availability.vendor_id and v.owner_id = auth.uid()));

-- -----------------------------------------------------------------------------
-- BOOKING ITEMS & STATUS HISTORY POLICIES
-- -----------------------------------------------------------------------------
create policy "booking_items_select"
  on public.booking_items for select to authenticated
  using (
    exists (
      select 1 from public.bookings b
      left join public.vendors v on v.id = b.vendor_id
      where b.id = booking_items.booking_id
        and (b.customer_id = auth.uid() or v.owner_id = auth.uid() or public.has_staff_permission('can_manage_bookings'))
    )
  );

create policy "booking_status_history_select"
  on public.booking_status_history for select to authenticated
  using (
    exists (
      select 1 from public.bookings b
      left join public.vendors v on v.id = b.vendor_id
      where b.id = booking_status_history.booking_id
        and (b.customer_id = auth.uid() or v.owner_id = auth.uid() or public.has_staff_permission('can_manage_bookings'))
    )
  );

-- -----------------------------------------------------------------------------
-- PAYMENTS, TRANSACTIONS, REFUNDS, COMMISSIONS POLICIES (Strictly Scoped)
-- -----------------------------------------------------------------------------
create policy "payments_select"
  on public.payments for select to authenticated
  using (
    customer_id = auth.uid()
    or exists (select 1 from public.vendors v where v.id = payments.vendor_id and v.owner_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

create policy "transactions_select"
  on public.transactions for select to authenticated
  using (actor_id = auth.uid() or public.current_user_role() = 'admin');

create policy "refunds_select"
  on public.refunds for select to authenticated
  using (
    exists (select 1 from public.bookings b where b.id = refunds.booking_id and b.customer_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

create policy "commissions_select"
  on public.commissions for select to authenticated
  using (
    exists (select 1 from public.vendors v where v.id = commissions.vendor_id and v.owner_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

-- -----------------------------------------------------------------------------
-- FAVORITES & NOTIFICATIONS POLICIES
-- -----------------------------------------------------------------------------
create policy "favorites_select"
  on public.favorites for select to authenticated
  using (customer_id = auth.uid());

create policy "favorites_insert"
  on public.favorites for insert to authenticated
  with check (customer_id = auth.uid());

create policy "favorites_delete"
  on public.favorites for delete to authenticated
  using (customer_id = auth.uid());

create policy "notifications_select"
  on public.notifications for select to authenticated
  using (user_id = auth.uid() or public.current_user_role() = 'admin');

create policy "notifications_update"
  on public.notifications for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

create policy "notifications_delete"
  on public.notifications for delete to authenticated
  using (user_id = auth.uid());

-- -----------------------------------------------------------------------------
-- SUBSCRIPTIONS, SUPPORT TICKETS, PLATFORM SETTINGS POLICIES
-- -----------------------------------------------------------------------------
create policy "subscriptions_select"
  on public.subscriptions for select to authenticated
  using (
    exists (select 1 from public.vendors v where v.id = subscriptions.vendor_id and v.owner_id = auth.uid())
    or public.current_user_role() = 'admin'
  );

create policy "support_tickets_select"
  on public.support_tickets for select to authenticated
  using (user_id = auth.uid() or public.current_user_role() in ('admin', 'staff'));

create policy "support_tickets_insert"
  on public.support_tickets for insert to authenticated
  with check (user_id = auth.uid());

create policy "support_tickets_update"
  on public.support_tickets for update to authenticated
  using (public.current_user_role() in ('admin', 'staff'))
  with check (public.current_user_role() in ('admin', 'staff'));

create policy "platform_settings_select"
  on public.platform_settings for select to anon, authenticated
  using (true);

create policy "platform_settings_admin_write"
  on public.platform_settings for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');
