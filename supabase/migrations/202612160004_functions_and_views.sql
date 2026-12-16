-- =============================================================================
-- HAVENTRA Migration 0004: Triggers, Anti-Escalation Guards, & Leaderboard View
-- =============================================================================

-- Auto-update updated_at in Asia/Kolkata context
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := timezone('Asia/Kolkata', now());
  return new;
end;
$$;

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

create trigger trg_staff_permissions_updated_at
  before update on public.staff_permissions
  for each row execute function public.set_updated_at();

create trigger trg_vendors_updated_at
  before update on public.vendors
  for each row execute function public.set_updated_at();

create trigger trg_services_updated_at
  before update on public.services
  for each row execute function public.set_updated_at();

create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- Automatically provision a profile when a new Supabase auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (
    id,
    role,
    full_name,
    email,
    email_verified,
    preferred_language
  )
  values (
    new.id,
    'customer',
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    new.email,
    (new.email_confirmed_at is not null),
    coalesce(nullif(new.raw_user_meta_data->>'preferred_language', ''), 'en')
  )
  on conflict (id) do update
    set email = excluded.email,
        email_verified = (new.email_confirmed_at is not null);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Prevent client-side privilege escalation on profiles
create or replace function public.guard_profile_sensitive_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_caller_role public.user_role;
begin
  -- Service role (auth.uid() is null in direct SQL/service role) bypasses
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

  return new;
end;
$$;

drop trigger if exists trg_guard_profile_sensitive on public.profiles;
create trigger trg_guard_profile_sensitive
  before update on public.profiles
  for each row execute function public.guard_profile_sensitive_columns();

-- Prevent vendor owners from self-approving or self-verifying
create or replace function public.guard_vendor_approval_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if not public.has_staff_permission('can_approve_vendors') then
    new.approval_status := old.approval_status;
    new.approval_notes := old.approval_notes;
    new.approved_by := old.approved_by;
    new.approved_at := old.approved_at;
    new.is_featured := old.is_featured;
    new.contact_email_verified := old.contact_email_verified;
    new.contact_mobile_verified := old.contact_mobile_verified;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_vendor_approval on public.vendors;
create trigger trg_guard_vendor_approval
  before update on public.vendors
  for each row execute function public.guard_vendor_approval_columns();

-- Vendor Performance Leaderboard View (Admin & Analytics)
create or replace view public.vendor_leaderboard
with (security_invoker = true) as
select
  v.id as vendor_id,
  v.slug,
  v.business_name_en,
  v.business_name_ta,
  v.category,
  v.district,
  v.approval_status,
  count(distinct b.id) as total_bookings,
  count(distinct b.id) filter (where b.status = 'completed') as completed_bookings,
  count(distinct b.id) filter (where b.status = 'accepted') as active_bookings,
  coalesce(sum(b.total_amount_inr) filter (where b.status in ('accepted', 'completed')), 0) as total_gmv_inr,
  coalesce(round(avg(r.rating)::numeric, 2), 0) as average_rating,
  count(distinct r.id) as review_count
from public.vendors v
left join public.bookings b on b.vendor_id = v.id
left join public.reviews r on r.vendor_id = v.id and r.is_published = true
group by v.id;
