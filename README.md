# HAVENTRA

**Discover. Connect. Celebrate.**  
*Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB*

HAVENTRA is a bilingual (**Tamil + English**) event discovery and booking marketplace designed for **Tamil Nadu, India** (`INR`, `Asia/Kolkata`).

---

## Core Architecture & Security Principles

- **Next.js App Router + TypeScript (strict) + Tailwind CSS v4**
- **Clear Frontend / Backend Separation**:
  - Client UI components under `src/components/`
  - Server-only privileged operations (`src/lib/supabase/admin.ts`, `src/lib/auth/guards.ts`) guarded by `import "server-only"`
  - Server-side Zod validation (`src/lib/validation/`) on every API mutation
- **PostgreSQL Row Level Security (RLS)** on all domain tables (`profiles`, `vendors`, `services`, `vendor_media`, `reels`, `bookings`, `reviews`, `staff_permissions`, `activity_logs`)
- **Dual-Factor Booking Gate**: Guests browse publicly; bookings require both Gmail OTP and Mobile OTP verification on the server. When an SMS gateway is not configured, Mobile OTP is explicitly reported as **pending integration** (never faked).
- **Manual Vendor Approval**: New vendor applications default to `approval_status = 'pending'` and are protected by SQL triggers and RLS until manually approved by a HAVENTRA admin or authorized staff member.

---

## Folder Structure

```text
├── .env.example
├── docs/
│   └── SUPABASE_SETUP.md
├── supabase/
│   ├── config.toml
│   └── migrations/
│       ├── 202612160001_initial_schema.sql
│       ├── 202612160002_rls_policies.sql
│       ├── 202612160003_storage_buckets.sql
│       └── 202612160004_functions_and_views.sql
└── src/
    ├── proxy.ts
    ├── app/
    │   ├── page.tsx                  # HAVENTRA Homepage
    │   ├── explore/page.tsx          # Public Guest Vendor Discovery
    │   ├── vendors/[slug]/page.tsx   # Vendor Profile, Packages & Booking Gate
    │   ├── reels/page.tsx            # Public Event Reels Feed
    │   ├── login/page.tsx            # Gmail OTP + Mobile OTP Status
    │   ├── bookings/page.tsx         # Customer My Bookings
    │   ├── profile/page.tsx          # Customer Profile & Verification Status
    │   ├── vendor/                   # Vendor Dashboard & Onboarding
    │   ├── admin/                    # Admin & Staff Command Center
    │   ├── auth/callback/route.ts    # Supabase Auth Callback
    │   └── api/                      # Server-Validated Route Handlers
    ├── components/                   # Modular UI Components
    ├── data/                         # Phase 1 Reference Showcase Catalog
    ├── lib/
    │   ├── auth/                     # Server RBAC & Dual-OTP Guards
    │   ├── constants/                # Branding, TN Districts, Categories
    │   ├── i18n/                     # Tamil & English Dictionary & Context
    │   ├── supabase/                 # Client, Server, Middleware, Admin Clients
    │   ├── utils/                    # INR & Asia/Kolkata IST Formatters
    │   └── validation/               # Zod Input Schemas
    └── types/                        # Domain & Database TypeScript Types
```

---

## Getting Started

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
```bash
cp .env.example .env.local
```
See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) for Supabase project setup and SQL migrations.

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Verify Type Safety, Lint, and Production Build
```bash
npm run typecheck
npm run lint
npm run build
```
