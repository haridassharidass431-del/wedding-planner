# HAVENTRA

**Discover. Connect. Celebrate.**  
*Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB*

This repository contains two app implementations: the Flutter app (`lib/`) and the
Next.js marketplace (`src/`). The default Vercel deployment serves the Flutter web
build from `build/web`; the Next.js app can be run locally with the npm scripts below.

HAVENTRA is a bilingual (**Tamil + English**) Event Management Marketplace launching in
**Thiruvarur, Tamil Nadu** (`INR`, `Asia/Kolkata`) and built to scale across Tamil Nadu
and India.

## Next.js marketplace

The Next.js app includes three integrated portals backed by a shared Supabase database:

1. **Public Feed & Customer Portal** (`/`, `/explore`, `/reels`, `/vendors/[slug]`,
   `/customer/*`) for guest discovery and customer bookings, favorites, notifications,
   support, and settings.
2. **Vendor Studio Portal** (`/vendor`, `/vendor/register`) for vendor applications,
   KYC and gallery uploads, service packages, availability, bookings, earnings, and
   review replies. New vendor accounts stay pending until approved by an administrator.
3. **Protected Admin Console** (`/admin`) for vendor approvals, customer and booking
   oversight, category management, platform settings, payment monitoring, and audit logs.

The app also supports a customer/vendor mode switcher and an extensible future delivery
module. Row-level security, server-side role checks, and Zod validation protect data and
mutations. SMS OTP and payment webhooks report pending integration (`503`) when gateway
secrets are absent; they do not simulate verification.

### Next.js commands

```bash
npm install
npm test
npm run typecheck
npm run lint
npm run build
```

See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) for database migrations (`0001`–`0008`)
and Supabase/Vercel setup details.

## Flutter web deployment

Vercel serves the committed `build/web` output as a static Flutter web app. To rebuild it,
run `bash scripts/vercel-build.sh` in an environment with Flutter available, then commit
the updated output. Flutter unit/widget tests run with `flutter test`.

The Flutter app currently uses `MockWeddingRepository`, an in-memory demo data source;
accounts, vendor submissions, approvals, bookings, and profile data reset when the process
restarts. The local demo admin is `admin@haventra.local` / `Admin123!`; do not use these
credentials in production. Flutter-side role checks demonstrate the customer, vendor, and
admin flows, but do not provide production security. Connect a trusted authentication and
backend service and enforce role and ownership policies before production use.
