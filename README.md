# HAVENTRA

**Discover. Connect. Celebrate.**  
*Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB*

HAVENTRA is a bilingual (**Tamil + English**) Event Management Marketplace launching in **Thiruvarur, Tamil Nadu** (`INR`, `Asia/Kolkata`) and built to scale across Tamil Nadu and India.

---

## Three Integrated Portals (One Shared Supabase Database)

1. **Public Feed & Customer Portal (`/`, `/explore`, `/reels`, `/vendors/[slug]`, `/customer/*`)**
   - Guest discovery across Thiruvarur and Tamil Nadu districts, event categories, reels, and vendor studios.
   - Protected customer hub (`/customer`, `/customer/bookings`, `/customer/favorites`, `/customer/notifications`, `/customer/support`, `/customer/settings`) with transactional booking requests, verified reviews, and favorites.
2. **Vendor Studio Portal (`/vendor`, `/vendor/register`)**
   - Vendor application & KYC document uploads (`vendor-documents`), public gallery uploads (`vendor-media`), INR service packages, availability calendar, booking request accept/reject/complete workflow, earnings/commission ledger, subscription tiers, and review replies.
   - New vendor accounts stay `pending` until manually approved by an authorized administrator.
3. **Protected Admin Command Console (`/admin`)**
   - Server-verified RBAC (`admin` / `staff`) for vendor approvals, customer & booking oversight, event/service category management, commission & platform settings, payment monitoring, and audit logs.
4. **Customer / Vendor Mode Switcher**
   - Side-menu switcher maintains **one unified user identity** (`profiles.active_mode`), enabling approved vendors to switch seamlessly between Customer Mode and Vendor Mode (`POST /api/account/mode`), while unapproved users see **Become a Vendor** or **Vendor Review Pending**.
5. **Extensible Future Delivery Module**
   - Delivery contracts are isolated in `src/lib/constants/delivery.ts` and deferred until real delivery operations launch.

---

## Architecture & Security

- **Instagram-Inspired Responsive UI**: Fixed left sidebar navigation, centered feed/workspace, optional right recommendation rail (`xl:`), compact mobile top bar, and mobile bottom navigation bar.
- **Row-Level Security (RLS)** enabled across all 20+ PostgreSQL tables with explicit `SELECT`, `INSERT`, `UPDATE`, and `DELETE` policies plus anti-escalation triggers.
- **Server-Side Validation**: Every mutation endpoint validates inputs with Zod and verifies session/role/permissions on the server.
- **Honest Integration Posture**: Mobile SMS OTP (`POST /api/auth/mobile-otp`) and Payment Webhooks (`POST /api/payments/webhook`) strictly report pending integration (`503`) when gateway secrets are absent—never simulating fake verification.

---

## Commands

```bash
npm install
npm test        # Run automated validation & security tests
npm run typecheck
npm run lint
npm run build
```

See [docs/SUPABASE_SETUP.md](docs/SUPABASE_SETUP.md) for database migrations (`0001`–`0008`) and Vercel deployment steps.
