-- =============================================================================
-- HAVENTRA Migration 0008: Tamil Nadu Locations, Mahal Details & Photo Moderation
-- Non-destructive forward migration preserving all existing tables & data
-- =============================================================================

-- 1. Extend vendors with structured Tamil Nadu Location, Map & Mahal Attributes
alter table public.vendors
  add column if not exists state text not null default 'Tamil Nadu',
  add column if not exists town_city text,
  add column if not exists locality text,
  add column if not exists pin_code text check (pin_code is null or pin_code ~ '^[1-9][0-9]{5}$'),
  add column if not exists google_maps_url text,
  add column if not exists latitude numeric(9,6),
  add column if not exists longitude numeric(9,6),
  add column if not exists capacity_seating integer check (capacity_seating is null or capacity_seating >= 0),
  add column if not exists capacity_dining integer check (capacity_dining is null or capacity_dining >= 0),
  add column if not exists facilities jsonb not null default '[]'::jsonb,
  add column if not exists service_districts text[] not null default '{}'::text[];

create index if not exists idx_vendors_location_hierarchy
  on public.vendors(approval_status, state, district, town_city, pin_code);

create index if not exists idx_vendors_service_districts
  on public.vendors using gin(service_districts);

-- 2. Extend vendor_media with Admin Moderation Status (no unreviewed photos in public listings)
alter table public.vendor_media
  add column if not exists moderation_status text not null default 'pending'
    check (moderation_status in ('pending', 'approved', 'rejected')),
  add column if not exists reviewed_by uuid references public.profiles(id) on delete set null,
  add column if not exists reviewed_at timestamptz,
  add column if not exists rejection_reason text;

create index if not exists idx_vendor_media_moderation
  on public.vendor_media(vendor_id, moderation_status, media_kind);

-- Prevent vendor owners from self-approving uploaded photos
create or replace function public.guard_vendor_media_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or public.has_staff_permission('can_approve_vendors') then
    return new;
  end if;

  if tg_op = 'INSERT' then
    new.moderation_status := 'pending';
    new.reviewed_by := null;
    new.reviewed_at := null;
    new.rejection_reason := null;
  elsif tg_op = 'UPDATE' then
    new.moderation_status := old.moderation_status;
    new.reviewed_by := old.reviewed_by;
    new.reviewed_at := old.reviewed_at;
    new.rejection_reason := old.rejection_reason;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_guard_vendor_media_moderation on public.vendor_media;
create trigger trg_guard_vendor_media_moderation
  before insert or update on public.vendor_media
  for each row execute function public.guard_vendor_media_moderation();

-- Replace public read policy on vendor_media so public visitors only see approved images
drop policy if exists "vendor_media_public_read" on public.vendor_media;
create policy "vendor_media_public_read"
  on public.vendor_media for select
  to anon, authenticated
  using (
    exists (
      select 1 from public.vendors v
      where v.id = vendor_media.vendor_id
        and (
          (v.approval_status = 'approved' and vendor_media.moderation_status = 'approved')
          or v.owner_id = auth.uid()
          or public.has_staff_permission('can_approve_vendors')
        )
    )
  );

-- 3. Normalized Location Hierarchy Reference Table (Tamil Nadu Launch -> All India Ready)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  country text not null default 'India',
  state text not null default 'Tamil Nadu',
  district_slug text not null,
  district_en text not null,
  district_ta text not null,
  town_en text not null,
  town_ta text not null,
  locality_en text,
  locality_ta text,
  pin_code text check (pin_code is null or pin_code ~ '^[1-9][0-9]{5}$'),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('Asia/Kolkata', now())
);

create index if not exists idx_locations_search
  on public.locations(state, district_slug, town_en, pin_code);

alter table public.locations enable row level security;

create policy "locations_public_read"
  on public.locations for select to anon, authenticated
  using (is_active = true or public.current_user_role() = 'admin');

create policy "locations_admin_write"
  on public.locations for all to authenticated
  using (public.current_user_role() = 'admin')
  with check (public.current_user_role() = 'admin');

-- Seed initial Tamil Nadu Locations prioritizing Thiruvarur and major hubs
insert into public.locations (state, district_slug, district_en, district_ta, town_en, town_ta, locality_en, locality_ta, pin_code)
values
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Thiruvarur', 'திருவாரூர்', 'South Main Street', 'தெற்கு வீதி', '610001'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Thiruvarur', 'திருவாரூர்', 'Vijayapuram', 'விஜயபுரம்', '610001'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Mannargudi', 'மன்னார்குடி', 'Big Bazaar', 'பெரிய கடைத்தெரு', '614001'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Thiruthuraipoondi', 'திருத்துறைப்பூண்டி', 'Town Center', 'நகர மையம்', '614713'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Nannilam', 'நன்னிலம்', 'Main Road', 'பிரதான சாலை', '610105'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Needamangalam', 'நீடாமங்கலம்', 'Railway Junction', 'ரயில் நிலையம்', '614404'),
  ('Tamil Nadu', 'thiruvarur', 'Thiruvarur', 'திருவாரூர்', 'Kudavasal', 'குடவாசல்', 'Temple Area', 'கோவில் பகுதி', '612601'),
  ('Tamil Nadu', 'thanjavur', 'Thanjavur', 'தஞ்சாவூர்', 'Thanjavur', 'தஞ்சாவூர்', 'Medical College Road', 'மருத்துவக் கல்லூரி சாலை', '613004'),
  ('Tamil Nadu', 'thanjavur', 'Thanjavur', 'தஞ்சாவூர்', 'Kumbakonam', 'கும்பகோணம்', 'Town Hall Road', 'டவுன் ஹால் சாலை', '612001'),
  ('Tamil Nadu', 'nagapattinam', 'Nagapattinam', 'நாகப்பட்டினம்', 'Nagapattinam', 'நாகப்பட்டினம்', 'Public Office Road', 'பொது அலுவலக சாலை', '611001'),
  ('Tamil Nadu', 'mayiladuthurai', 'Mayiladuthurai', 'மயிலாடுதுறை', 'Mayiladuthurai', 'மயிலாடுதுறை', 'Koranad', 'கூறைநாடு', '609001'),
  ('Tamil Nadu', 'chennai', 'Chennai', 'சென்னை', 'Chennai', 'சென்னை', 'T. Nagar', 'தி. நகர்', '600017'),
  ('Tamil Nadu', 'chennai', 'Chennai', 'சென்னை', 'Chennai', 'சென்னை', 'Anna Nagar', 'அண்ணா நகர்', '600040'),
  ('Tamil Nadu', 'coimbatore', 'Coimbatore', 'கோயம்புத்தூர்', 'Coimbatore', 'கோயம்புத்தூர்', 'RS Puram', 'ஆர்.எஸ். புரம்', '641002'),
  ('Tamil Nadu', 'madurai', 'Madurai', 'மதுரை', 'Madurai', 'மதுரை', 'KK Nagar', 'கே.கே. நகர்', '625020'),
  ('Tamil Nadu', 'tiruchirappalli', 'Tiruchirappalli', 'திருச்சிராப்பள்ளி', 'Tiruchirappalli', 'திருச்சிராப்பள்ளி', 'Thillai Nagar', 'தில்லை நகர்', '620018')
on conflict do nothing;
