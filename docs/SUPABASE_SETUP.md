# HAVENTRA — Supabase & Vercel Deployment Setup Guide

Follow these steps to connect HAVENTRA to your Supabase PostgreSQL, Authentication, and Storage project and deploy to Vercel.

## 1. Create a Supabase Project
1. Sign in to [Supabase](https://supabase.com) and create a project in **Mumbai (`ap-south-1`)** for optimal latency across Thiruvarur and Tamil Nadu.
2. Under **Project Settings → API**, copy:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (**server-only**, never expose in browser code or commit to Git)

## 2. Configure Environment Variables
Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Configure `PAYMENT_WEBHOOK_SECRET` for server-side HMAC webhook verification and keep `SMS_PROVIDER=none` until a live Twilio/MSG91 account is attached.

## 3. Run Database Migrations (0001 → 0008)
Run all eight migrations in exact order inside `supabase/migrations/`:

1. `202612160001_initial_schema.sql` — Core tables, enums, indexes (`INR`, `Asia/Kolkata`).
2. `202612160002_rls_policies.sql` — Initial RLS policies & permission helpers.
3. `202612160003_storage_buckets.sql` — Storage buckets (`vendor-media`, `vendor-reels`, `vendor-documents`).
4. `202612160004_functions_and_views.sql` — `handle_new_user()`, escalation guards, and `vendor_leaderboard`.
5. `202612160005_marketplace_normalization.sql` — Normalized `customer_profiles`, `vendor_verifications`, `event_categories`, `service_categories`, `service_packages`, `vendor_availability`, `booking_items`, `booking_status_history`, `payments`, `transactions`, `refunds`, `commissions`, `favorites`, `notifications`, `subscriptions`, `support_tickets`, `platform_settings`, `active_mode`, and atomic `create_verified_booking()` RPC.
6. `202612160006_security_hardening_rls.sql` — Granular `SELECT/INSERT/UPDATE/DELETE` RLS across all tables plus review/booking/mode-switch integrity triggers.
7. `202612160007_ux_and_security_policies.sql` — Explicit `INSERT/UPDATE/DELETE` RLS policies on financial, verification, review, and subscription tables.
8. `202612160008_locations_mahal_media_review.sql` — Tamil Nadu `locations` hierarchy, Mahal venue/map/capacity/facilities columns on `vendors`, and admin `moderation_status` guard on `vendor_media`.

### Using Supabase CLI
```bash
npx supabase link --project-ref <your-project-ref>
npx supabase db push
```

## 4. Configure Authentication
1. In **Authentication → URL Configuration**:
   - Set **Site URL** to your Vercel/local URL (`http://localhost:3000` for dev).
   - Add `<your-origin>/auth/callback` to **Redirect URLs**.
2. Enable Email/Password & Email OTP under **Authentication → Providers → Email**.

## 5. Provision the First Admin
Admin privileges are never granted through public signup. After creating your account, promote your profile in the Supabase SQL Editor:

```sql
update public.profiles
set role = 'admin', email_verified = true, mobile_verified = true
where email = 'your-admin@gmail.com';
```

## 6. Vercel Deployment Checklist
1. Push repository to GitHub.
2. Import repository in Vercel (Next.js App Router auto-detected).
3. Add all variables from `.env.example` in Vercel Project Settings (mark `SUPABASE_SERVICE_ROLE_KEY` and `PAYMENT_WEBHOOK_SECRET` as server environment variables).
4. Use Supabase Transaction Pooler (`port 6543`) if running direct server connections alongside Supabase REST/SSR.
