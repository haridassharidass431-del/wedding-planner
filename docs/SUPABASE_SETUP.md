# HAVENTRA — Supabase Connection & Migration Setup Guide

Follow these steps to connect HAVENTRA to your Supabase PostgreSQL, Authentication, and Storage project.

## 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a new project in a nearby region (e.g., **Mumbai `ap-south-1`** for Tamil Nadu latency).
2. Under **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**server-only**, never expose in client code or commit to Git)

## 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Fill in the Supabase keys in `.env.local`. Keep `SMS_PROVIDER=none` until you connect a real SMS provider (Twilio Verify or MSG91).

## 3. Run Database Migrations
All schema, Row Level Security (RLS), storage bucket, and trigger/view definitions live under `supabase/migrations/`:

1. `supabase/migrations/202612160001_initial_schema.sql` — Tables, enums, constraints, and indexes (`INR`, `Asia/Kolkata`).
2. `supabase/migrations/202612160002_rls_policies.sql` — Strict RLS policies & `has_staff_permission` / `is_dual_verified_customer` helpers.
3. `supabase/migrations/202612160003_storage_buckets.sql` — Storage buckets (`vendor-media`, `vendor-reels`, `vendor-documents`) and path-scoped policies.
4. `supabase/migrations/202612160004_functions_and_views.sql` — `handle_new_user()`, anti-privilege-escalation triggers, and `vendor_leaderboard`.

### Option A: Using Supabase CLI
```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

### Option B: Using Supabase SQL Editor
Run the four migration files in exact numerical order (`0001` → `0004`) inside **SQL Editor** in the Supabase Dashboard.

## 4. Configure Authentication (Gmail OTP + Redirects)
1. In **Authentication → URL Configuration**:
   - Set **Site URL** to `http://localhost:3000` (or your production domain).
   - Add `http://localhost:3000/auth/callback` to **Redirect URLs**.
2. Under **Authentication → Providers → Email**, ensure Email OTP / Magic Link is enabled.
3. For **Mobile OTP**, configure **Authentication → Providers → Phone** with Twilio or MSG91 and update `SMS_PROVIDER` + credentials in `.env.local`. Until configured, `/api/auth/mobile-otp` transparently reports `pending_integration` and never simulates fake verification.

## 5. Provision the First HAVENTRA Admin
After signing in once with your admin Gmail account, promote that profile inside the Supabase SQL Editor (running as `postgres`):

```sql
update public.profiles
set role = 'admin', email_verified = true, mobile_verified = true
where email = 'your-admin@gmail.com';
```
