-- =============================================================================
-- HAVENTRA Migration 0005: Normalized Marketplace Schema & Transactional RPC
-- Target Launch: Thiruvarur, Tamil Nadu | Scalable to 100k Customers / 5k Vendors
-- =============================================================================

-- 1. Account Mode Switcher on Profiles (Single Identity: Customer <-> Vendor)
alter table public.profiles
  add column if not exists active_mode text not null default 'customer'
  check (active_mode in ('customer', 'vendor'));

-- 2. Customer Profiles (1:1 extension keeping customer preferences separate from vendor details)
create table if not exists public.customer_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  preferred_district text default 'thiruvarur',
  preferred_event_type text,
  city text,
  saved_budget_inr integer check (saved_budget_inr is null or saved_budget_inr >= 0),
  notification_email boolean not null default true,
  notification_sms boolean not null default false,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

-- 3. Vendor Verification Documents & Review Records (Paths in Supabase Storage)
create table if not exists public.vendor_verifications (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  document_type text not null check (document_type in ('gst_certificate', 'pan_card', 'aadhaar_masked', 'trade_license', 'venue_proof')),
  storage_path text not null,
  document_number_masked text,
  verification_status text not null default 'pending' check (verification_status in ('pending', 'verified', 'rejected')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  reviewer_notes text,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_vendor_verifications_vendor on public.vendor_verifications(vendor_id, verification_status);

-- 4. Event Categories (Admin-Managed)
create table if not exists public.event_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ta text not null,
  description_en text,
  description_ta text,
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

-- 5. Service Categories (Admin-Managed)
create table if not exists public.service_categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_en text not null,
  name_ta text not null,
  summary_en text,
  summary_ta text,
  icon_key text not null default 'sparkles',
  display_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

-- Seed initial Tamil Nadu Event & Service Categories idempotently
insert into public.event_categories (slug, name_en, name_ta, display_order)
values
  ('wedding', 'Wedding', 'திருமணம்', 1),
  ('engagement', 'Engagement', 'நிச்சயதார்த்தம்', 2),
  ('birthday', 'Birthday', 'பிறந்தநாள்', 3),
  ('corporate', 'Corporate', 'நிறுவன நிகழ்வு', 4),
  ('baby-shower', 'Baby Shower', 'வளைகாப்பு', 5),
  ('housewarming', 'Housewarming', 'கிரகப்பிரவேசம்', 6)
on conflict (slug) do nothing;

insert into public.service_categories (slug, name_en, name_ta, icon_key, display_order)
values
  ('kalyana-mandapam', 'Kalyana Mandapam & Halls', 'கல்யாண மண்டபங்கள்', 'building', 1),
  ('catering-virundhu', 'Catering & Kalyana Virundhu', 'சமையல் & கல்யாண விருந்து', 'utensils', 2),
  ('photography-cinema', 'Photography & Event Cinema', 'புகைப்படம் & வீடியோ', 'camera', 3),
  ('bridal-makeup', 'Bridal Makeup & Styling', 'மணப்பெண் அலங்காரம்', 'sparkles', 4),
  ('floral-stage-decor', 'Floral & Mandapam Decor', 'பூ அலங்காரம் & மேடை', 'flower', 5),
  ('nadaswaram-music', 'Nadaswaram & Live Music', 'நாதஸ்வரம் & இன்னிசை', 'music', 6),
  ('mehandi-sangeet', 'Mehandi & Cultural Artists', 'மெஹந்தி & கலைஞர்கள்', 'palette', 7),
  ('lighting-sound', 'Lighting, Pandal & Sound', 'ஒளி, ஒலி & பந்தல்', 'lamp', 8)
on conflict (slug) do nothing;

-- 6. Service Packages
create table if not exists public.service_packages (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  package_name_en text not null,
  package_name_ta text,
  price_inr integer not null check (price_inr >= 0),
  inclusions jsonb not null default '[]'::jsonb,
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_service_packages_vendor on public.service_packages(vendor_id, is_active);

-- 7. Vendor Availability Calendar
create table if not exists public.vendor_availability (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  available_date date not null,
  status text not null default 'available' check (status in ('available', 'booked', 'blocked')),
  note text,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now()),
  unique (vendor_id, available_date)
);

create index if not exists idx_vendor_availability_lookup on public.vendor_availability(vendor_id, available_date, status);

-- 8. Booking Items & Booking Status History
create table if not exists public.booking_items (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  package_id uuid references public.service_packages(id) on delete set null,
  item_title text not null,
  quantity integer not null default 1 check (quantity > 0),
  unit_price_inr integer not null check (unit_price_inr >= 0),
  subtotal_inr integer not null check (subtotal_inr >= 0),
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_booking_items_booking on public.booking_items(booking_id);

create table if not exists public.booking_status_history (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete cascade,
  previous_status public.booking_status,
  new_status public.booking_status not null,
  changed_by uuid references public.profiles(id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_booking_history_booking on public.booking_status_history(booking_id, created_at desc);

-- 9. Payments, Transactions, Refunds, & Commissions
create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.bookings(id) on delete restrict,
  customer_id uuid not null references public.profiles(id) on delete restrict,
  vendor_id uuid not null references public.vendors(id) on delete restrict,
  amount_inr integer not null check (amount_inr >= 0),
  currency text not null default 'INR',
  gateway text not null default 'pending_gateway',
  gateway_order_id text unique,
  gateway_payment_id text unique,
  status text not null default 'pending' check (status in ('pending', 'authorized', 'captured', 'failed', 'refunded')),
  verified_via_webhook boolean not null default false,
  paid_at timestamptz,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_payments_booking on public.payments(booking_id, status);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid references public.payments(id) on delete set null,
  booking_id uuid references public.bookings(id) on delete set null,
  actor_id uuid references public.profiles(id) on delete set null,
  tx_type text not null check (tx_type in ('charge', 'payout', 'refund', 'subscription', 'commission')),
  amount_inr integer not null check (amount_inr >= 0),
  status text not null default 'pending' check (status in ('pending', 'settled', 'failed', 'reversed')),
  external_ref text unique,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create table if not exists public.refunds (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments(id) on delete restrict,
  booking_id uuid not null references public.bookings(id) on delete restrict,
  amount_inr integer not null check (amount_inr > 0),
  reason text not null,
  status text not null default 'requested' check (status in ('requested', 'approved', 'processed', 'rejected')),
  processed_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create table if not exists public.commissions (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null unique references public.bookings(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete restrict,
  gross_amount_inr integer not null check (gross_amount_inr >= 0),
  commission_rate_pct numeric(5,2) not null default 5.00 check (commission_rate_pct >= 0 and commission_rate_pct <= 100),
  commission_amount_inr integer not null check (commission_amount_inr >= 0),
  vendor_net_inr integer not null check (vendor_net_inr >= 0),
  settlement_status text not null default 'pending' check (settlement_status in ('pending', 'settled', 'waived')),
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_commissions_vendor on public.commissions(vendor_id, settlement_status);

-- 10. Favorites & Notifications
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  unique (customer_id, vendor_id)
);

create index if not exists idx_favorites_customer on public.favorites(customer_id, created_at desc);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title_en text not null,
  title_ta text,
  body_en text not null,
  body_ta text,
  category text not null default 'system' check (category in ('booking', 'approval', 'payment', 'review', 'support', 'system')),
  link_url text,
  is_read boolean not null default false,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_notifications_user_unread on public.notifications(user_id, is_read, created_at desc);

-- 11. Vendor Subscriptions & Support Tickets & Platform Settings
create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references public.vendors(id) on delete cascade,
  plan_code text not null default 'free_starter' check (plan_code in ('free_starter', 'growth_pro', 'featured_elite')),
  price_inr integer not null default 0 check (price_inr >= 0),
  status text not null default 'active' check (status in ('active', 'past_due', 'cancelled', 'expired')),
  starts_at timestamptz not null default timezone('Asia/Kolkata', now()),
  ends_at timestamptz,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_subscriptions_vendor on public.subscriptions(vendor_id, status);

create table if not exists public.support_tickets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_context text not null default 'customer' check (role_context in ('customer', 'vendor')),
  subject text not null,
  message text not null,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
  admin_response text,
  resolved_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default timezone('Asia/Kolkata', now()),
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_support_tickets_user on public.support_tickets(user_id, created_at desc);

create table if not exists public.platform_settings (
  key text primary key,
  value jsonb not null,
  updated_by uuid references public.profiles(id) on delete set null,
  updated_at timestamptz not null default timezone('Asia/Kolkata', now())
);

insert into public.platform_settings (key, value)
values
  ('default_commission_rate_pct', '5'::jsonb),
  ('launch_district', '"thiruvarur"'::jsonb),
  ('currency', '"INR"'::jsonb),
  ('timezone', '"Asia/Kolkata"'::jsonb)
on conflict (key) do nothing;

-- Attach updated_at triggers to newly added mutable tables
create trigger trg_customer_profiles_updated_at
  before update on public.customer_profiles
  for each row execute function public.set_updated_at();

create trigger trg_vendor_verifications_updated_at
  before update on public.vendor_verifications
  for each row execute function public.set_updated_at();

create trigger trg_event_categories_updated_at
  before update on public.event_categories
  for each row execute function public.set_updated_at();

create trigger trg_service_categories_updated_at
  before update on public.service_categories
  for each row execute function public.set_updated_at();

create trigger trg_service_packages_updated_at
  before update on public.service_packages
  for each row execute function public.set_updated_at();

create trigger trg_vendor_availability_updated_at
  before update on public.vendor_availability
  for each row execute function public.set_updated_at();

create trigger trg_payments_updated_at
  before update on public.payments
  for each row execute function public.set_updated_at();

create trigger trg_refunds_updated_at
  before update on public.refunds
  for each row execute function public.set_updated_at();

create trigger trg_commissions_updated_at
  before update on public.commissions
  for each row execute function public.set_updated_at();

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create trigger trg_support_tickets_updated_at
  before update on public.support_tickets
  for each row execute function public.set_updated_at();

-- 12. Atomic Transactional Booking Creation Function
create or replace function public.create_verified_booking(
  p_vendor_id uuid,
  p_service_id uuid,
  p_package_id uuid,
  p_event_date date,
  p_event_time_slot text,
  p_event_type text,
  p_district text,
  p_venue_address text,
  p_guest_count integer,
  p_customer_notes text
)
returns public.bookings
language plpgsql
security definer
set search_path = public
as $$
declare
  v_customer_id uuid := auth.uid();
  v_vendor public.vendors%rowtype;
  v_price_inr integer;
  v_item_title text;
  v_avail_status text;
  v_commission_rate numeric(5,2) := 5.00;
  v_commission_amt integer;
  v_booking public.bookings%rowtype;
  v_ref text;
begin
  if v_customer_id is null then
    raise exception 'Authentication required';
  end if;

  if not public.is_dual_verified_customer() then
    raise exception 'Both Gmail and Mobile verification are required before booking';
  end if;

  select * into v_vendor
  from public.vendors
  where id = p_vendor_id and approval_status = 'approved';

  if not found then
    raise exception 'Vendor not found or not approved';
  end if;

  -- Lock availability row for date if present
  select status into v_avail_status
  from public.vendor_availability
  where vendor_id = p_vendor_id and available_date = p_event_date
  for update;

  if v_avail_status in ('booked', 'blocked') then
    raise exception 'Selected date is unavailable for this vendor';
  end if;

  v_price_inr := v_vendor.starting_price_inr;
  v_item_title := v_vendor.business_name_en || ' Base Event Package';

  if p_package_id is not null then
    select price_inr, package_name_en into v_price_inr, v_item_title
    from public.service_packages
    where id = p_package_id and vendor_id = p_vendor_id and is_active = true;
    if not found then
      raise exception 'Selected service package is unavailable';
    end if;
  elsif p_service_id is not null then
    select price_inr, title_en into v_price_inr, v_item_title
    from public.services
    where id = p_service_id and vendor_id = p_vendor_id and is_active = true;
    if not found then
      raise exception 'Selected service is unavailable';
    end if;
  end if;

  select coalesce((value::text)::numeric, 5.00) into v_commission_rate
  from public.platform_settings
  where key = 'default_commission_rate_pct';

  v_ref := 'HVT-' || to_char(timezone('Asia/Kolkata', now()), 'YYMMDD') || '-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  insert into public.bookings (
    booking_reference, customer_id, vendor_id, service_id,
    event_date, event_time_slot, event_type, district,
    venue_address, guest_count, total_amount_inr, customer_notes, status
  ) values (
    v_ref, v_customer_id, p_vendor_id, p_service_id,
    p_event_date, p_event_time_slot, p_event_type, p_district,
    p_venue_address, p_guest_count, v_price_inr, p_customer_notes, 'pending'
  )
  returning * into v_booking;

  insert into public.booking_items (
    booking_id, service_id, package_id, item_title, quantity, unit_price_inr, subtotal_inr
  ) values (
    v_booking.id, p_service_id, p_package_id, v_item_title, 1, v_price_inr, v_price_inr
  );

  insert into public.booking_status_history (
    booking_id, previous_status, new_status, changed_by, note
  ) values (
    v_booking.id, null, 'pending', v_customer_id, 'Booking request submitted'
  );

  v_commission_amt := round((v_price_inr * v_commission_rate) / 100.0);
  insert into public.commissions (
    booking_id, vendor_id, gross_amount_inr, commission_rate_pct, commission_amount_inr, vendor_net_inr
  ) values (
    v_booking.id, p_vendor_id, v_price_inr, v_commission_rate, v_commission_amt, greatest(v_price_inr - v_commission_amt, 0)
  );

  insert into public.notifications (
    user_id, title_en, title_ta, body_en, body_ta, category, link_url
  ) values (
    v_vendor.owner_id,
    'New Booking Request ' || v_ref,
    'புதிய முன்பதிவு கோரிக்கை ' || v_ref,
    'A verified customer requested ' || p_event_type || ' on ' || p_event_date::text || '.',
    p_event_date::text || ' அன்று புதிய நிகழ்வு முன்பதிவு கோரிக்கை வந்துள்ளது.',
    'booking',
    '/vendor'
  );

  return v_booking;
end;
$$;
