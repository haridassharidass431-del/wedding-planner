-- =============================================================================
-- HAVENTRA Migration 0001: Initial Database Schema
-- Currency: INR | Timezone: Asia/Kolkata | Launch Region: Tamil Nadu, India
-- =============================================================================

create extension if not exists "pgcrypto";

-- Role & Workflow Enums
do $$ begin
  create type public.user_role as enum ('customer', 'vendor', 'staff', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.vendor_approval_status as enum ('pending', 'approved', 'rejected', 'suspended');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum ('pending', 'accepted', 'rejected', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_type as enum ('photo', 'reel');
exception when duplicate_object then null; end $$;

-- 1. User Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role public.user_role not null default 'customer',
  full_name text,
  email text,
  email_verified boolean not null default false,
  mobile_number text,
  mobile_verified boolean not null default false,
  preferred_language text not null default 'en' check (preferred_language in ('en', 'ta')),
  district text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_profiles_email on public.profiles(email);

-- 2. Granular Staff Permissions (for Staff role managed by Admin)
create table if not exists public.staff_permissions (
  id uuid primary key default gen_random_uuid(),
  staff_user_id uuid not null unique references public.profiles(id) on delete cascade,
  can_approve_vendors boolean not null default false,
  can_manage_customers boolean not null default false,
  can_manage_bookings boolean not null default false,
  can_view_activity_logs boolean not null default false,
  can_manage_staff boolean not null default false,
  assigned_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

-- 3. Vendors (Manual HAVENTRA Admin Approval Required Before Public Listing)
create table if not exists public.vendors (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null unique references public.profiles(id) on delete cascade,
  slug text not null unique,
  business_name_en text not null,
  business_name_ta text,
  category text not null,
  district text not null,
  city_area text,
  address text,
  description_en text,
  description_ta text,
  contact_email text not null,
  contact_email_verified boolean not null default false,
  contact_mobile text not null,
  contact_mobile_verified boolean not null default false,
  gst_or_reg_number text,
  starting_price_inr integer not null default 0 check (starting_price_inr >= 0),
  approval_status public.vendor_approval_status not null default 'pending',
  approval_notes text,
  approved_by uuid references public.profiles(id) on delete set null,
  approved_at timestamptz,
  is_featured boolean not null default false,
  cover_image_url text,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_vendors_public_listing
  on public.vendors(approval_status, district, category);
create index if not exists idx_vendors_featured
  on public.vendors(is_featured) where approval_status = 'approved';

-- 4. Vendor Services & Packages (INR pricing)
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  title_en text not null,
  title_ta text,
  description_en text,
  description_ta text,
  price_inr integer not null check (price_inr >= 0),
  price_unit text not null default 'per_event',
  capacity_min integer check (capacity_min is null or capacity_min >= 0),
  capacity_max integer check (capacity_max is null or capacity_max >= 0),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now()),
  constraint chk_capacity_range check (
    capacity_min is null or capacity_max is null or capacity_max >= capacity_min
  )
);

create index if not exists idx_services_vendor_active on public.services(vendor_id, is_active);

-- 5. Vendor Media (Photos & Reels Metadata linked to Supabase Storage)
create table if not exists public.vendor_media (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  media_kind public.media_type not null,
  storage_path text not null,
  public_url text,
  caption_en text,
  caption_ta text,
  duration_seconds integer check (duration_seconds is null or duration_seconds > 0),
  is_cover boolean not null default false,
  display_order integer not null default 0,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_vendor_media_vendor on public.vendor_media(vendor_id, media_kind);

-- 6. Public Event Reels Feed
create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  title_en text not null,
  title_ta text,
  video_storage_path text not null,
  thumbnail_url text,
  district text not null,
  category text not null,
  views_count integer not null default 0 check (views_count >= 0),
  likes_count integer not null default 0 check (likes_count >= 0),
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_reels_feed on public.reels(is_published, district, category, created_at desc);

-- 7. Event Bookings (Requires Dual-Verified Customer + Approved Vendor)
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  booking_reference text not null unique,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  vendor_id uuid not null references public.vendors(id) on delete restrict,
  service_id uuid references public.services(id) on delete set null,
  event_date date not null,
  event_time_slot text,
  event_type text not null,
  district text not null,
  venue_address text,
  guest_count integer check (guest_count is null or guest_count > 0),
  total_amount_inr integer not null check (total_amount_inr >= 0),
  customer_notes text,
  vendor_notes text,
  status public.booking_status not null default 'pending',
  cancelled_by uuid references public.profiles(id) on delete set null,
  cancellation_reason text,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_bookings_customer on public.bookings(customer_id, created_at desc);
create index if not exists idx_bookings_vendor on public.bookings(vendor_id, status, event_date);

-- 8. Customer Reviews & Ratings (1 review per completed booking)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  customer_id uuid not null references public.profiles(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  rating smallint not null check (rating between 1 and 5),
  comment_en text,
  comment_ta text,
  vendor_reply text,
  is_published boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_reviews_vendor on public.reviews(vendor_id, is_published, created_at desc);

-- 9. Audit & Activity Logs (Admin / Staff Monitoring)
create table if not exists public.activity_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  actor_role public.user_role,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_activity_logs_created on public.activity_logs(created_at desc);
create index if not exists idx_activity_logs_actor on public.activity_logs(actor_id);
