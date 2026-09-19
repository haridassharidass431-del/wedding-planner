# HAVENTRA — Wedding Planner (MVP Release)

> **"Plan Your Wedding, All in One Place"**  
> *A production-structured, responsive wedding services marketplace platform focused on Tamil Nadu wedding halls, party halls, and vendor discovery with smart date availability.*

---

## 💍 About Haventra

**HAVENTRA** is an innovative wedding technology platform connecting couples with wedding venues and wedding services across Tamil Nadu. This initial MVP focuses on:

* **Wedding Halls (Mandapams)**: Dedicated discovery, AC & traditional hall filters, capacity, amenities.
* **Party Halls & Banquets**: Intimate celebrations, sangeet, engagements, birthdays.
* **Smart Date Availability Engine**: Live date selection (e.g., *15 December 2026*) with real-time status (`AVAILABLE`, `BOOKED`, `BLOCKED`) and an instant **"Show Available Only"** filter.
* **Multi-Persona Portals**:
  * **Customer**: Search, filter, date check, booking enquiries, saved venues, customer profile.
  * **Vendor**: Dashboard, business profile editor, interactive calendar manager (toggle date availability), customer enquiry management.
  * **Admin**: Platform oversight, Demo Vendor CRUD (Add, Edit, Delete, Reset), categories, locations.
* **Tamil Nadu Pilot Locations**: Thiruvarur, Thanjavur, Nagapattinam, Mayiladuthurai, Kumbakonam, Tiruchirappalli.
* **Official Haventra Brand Design**: Royal Violet / Deep Plum primary palette, subtle gold accents, pure white background, and official brand logo.

---

## ⚠️ Important Demo Data Notice

Real-world vendor data has not yet been collected. In accordance with strict data integrity rules:
* All sample vendors in this MVP are **fictional demo entries** created solely for development, testing, and UI evaluation.
* Every vendor is visibly badged with: `"Demo Vendor — Sample Data"`.
* No fake customer reviews or simulated personal phone numbers are used.

---

## 🛠️ Technology Stack

* **Frontend Framework**: React 18 with TypeScript
* **Build Tool**: Vite 6
* **Styling**: Tailwind CSS (custom plum/violet and gold color scheme)
* **Routing**: React Router 6
* **Icons**: Lucide React
* **Persistence & Reactivity**: Reactive local storage engine with custom event dispatching (prepared for direct Supabase PostgreSQL migration)
* **Deployment**: Netlify ready (`netlify.toml` + `_redirects` included)

---

## 📁 Complete Folder Structure

```
Wedding Project/
├── public/
│   ├── haventra-logo.jpg          # Official Haventra brand logo
│   └── _redirects                  # Netlify SPA redirect rules
├── src/
│   ├── assets/
│   │   └── logo.jpg                # Brand asset backup
│   ├── components/
│   │   ├── auth/
│   │   │   └── AuthModal.tsx       # Multi-role sign-in modal with quick demo logins
│   │   ├── common/
│   │   │   ├── BrandLogo.tsx       # Standardized official logo component
│   │   │   ├── DemoNoticeBadge.tsx # "Demo Vendor — Sample Data" notice badge
│   │   │   ├── Footer.tsx          # Plum footer with links & data integrity disclaimer
│   │   │   ├── MobileNav.tsx       # Mobile bottom navigation bar
│   │   │   ├── Modal.tsx           # Accessible reusable modal wrapper
│   │   │   └── Navbar.tsx          # Header with role testing switcher & links
│   │   ├── search/
│   │   │   ├── FilterSidebar.tsx   # Desktop filters (Smart date, budget, capacity, amenities)
│   │   │   ├── HeroSearchBar.tsx   # Hero search bar (Location, Date, Category)
│   │   │   └── MobileFilterDrawer.tsx # Mobile filter sheet
│   │   ├── splash/
│   │   │   └── SplashScreen.tsx    # Branded splash loading experience
│   │   └── vendor/
│   │       ├── AvailabilityCalendar.tsx # Interactive calendar (Available/Booked/Blocked)
│   │       ├── BookingEnquiryModal.tsx # Booking enquiry submission form
│   │       ├── VendorCard.tsx      # Reusable vendor card
│   │       ├── VendorGallery.tsx   # Large gallery with thumbnails & lightbox
│   │       └── VendorGrid.tsx      # Responsive grid with empty state handling
│   ├── context/
│   │   ├── AuthContext.tsx         # User authentication & role management
│   │   ├── BookingContext.tsx      # Enquiries tracking & real-time updates
│   │   └── FavoritesContext.tsx    # Saved/bookmarked venues
│   ├── data/
│   │   ├── categories.ts           # 9 wedding service categories
│   │   ├── demoVendors.ts          # 5 wedding halls, 3 party halls, 3 caterers, 2 photographers, 2 decorators, 2 makeup
│   │   ├── facilities.ts           # AC, Parking, Dining, Generator, etc.
│   │   └── locations.ts            # Tamil Nadu pilot locations
│   ├── pages/
│   │   ├── AdminDashboardPage.tsx  # Admin portal (Vendor CRUD, categories, locations, audits)
│   │   ├── CategoryExplorePage.tsx # All categories explorer (Catering, Photo, Decor, etc.)
│   │   ├── CustomerProfilePage.tsx # My profile, My Bookings, My Enquiries, Saved Venues
│   │   ├── HomePage.tsx            # Hero, categories, hall comparison, featured venues
│   │   ├── NotFoundPage.tsx        # 404 handler
│   │   ├── PartyHallsPage.tsx      # Dedicated Party Hall results & filters
│   │   ├── VendorDashboardPage.tsx # Vendor management, calendar date editor, enquiries
│   │   ├── VendorDetailsPage.tsx   # Venue details, interactive calendar, enquiry form
│   │   └── WeddingHallsPage.tsx    # Dedicated Wedding Hall results & filters
│   ├── services/
│   │   ├── authService.ts          # Multi-persona mock auth
│   │   ├── availabilityService.ts  # Date availability query and update engine
│   │   ├── bookingService.ts       # Enquiry submission & status tracking
│   │   ├── storageService.ts       # Reactive local storage engine
│   │   └── vendorService.ts        # Vendor querying, filtering & CRUD
│   ├── types/
│   │   ├── auth.ts                 # User & UserRole types ('customer' | 'vendor' | 'admin')
│   │   ├── availability.ts         # AvailabilityStatus ('available' | 'booked' | 'blocked')
│   │   ├── booking.ts              # BookingEnquiry & BookingFormData
│   │   ├── filter.ts               # FilterState interface & default state
│   │   ├── supabase.ts             # Exact future PostgreSQL/Supabase database contracts
│   │   └── vendor.ts               # Vendor, ServiceCategory, HallType, PriceTier
│   ├── utils/
│   │   ├── currency.ts             # Indian Rupee (INR) formatting (e.g. ₹85,000)
│   │   ├── date.ts                 # Date helpers, month & calendar math
│   │   └── i18n.ts                 # Text string dictionary structured for future Tamil rollout
│   ├── App.tsx                     # Main router and layout coordinator
│   ├── index.css                   # Tailwind directives & styles
│   └── main.tsx                    # React entrypoint
├── index.html                      # Title, meta, favicon, fonts
├── netlify.toml                    # Netlify production build configuration
├── package.json                    # Project dependencies and build scripts
├── postcss.config.js               # PostCSS configuration
├── tailwind.config.js              # Custom Plum/Violet & Gold design theme
└── tsconfig.json                   # TypeScript configuration
```

---

## 🚀 How to Run Locally in VS Code

### Prerequisites
* **Node.js**: v18.0 or higher (tested with Node v25.5.0)
* **npm**: v9.0 or higher (tested with npm 11.8.0)
* **VS Code** (or any modern code editor)

### Step-by-Step Instructions

1. **Open the project folder in VS Code**:
   ```bash
   cd "c:\Users\WELCOME\Documents\Wedding Project"
   code .
   ```

2. **Install dependencies** (if not already installed):
   ```bash
   npm install
   ```

3. **Start the local development server**:
   ```bash
   npm run dev
   ```

4. **Open your browser**:
   Navigate to:
   ```
   http://localhost:5173
   ```

5. **Build for Production**:
   ```bash
   npm run build
   ```
   The compiled static website will be created in the `dist/` directory.

---

## 🧪 Testing the 3 Personas & Core Features

In the top banner of every page, a **Test Role Switcher** pill allows you to switch personas instantly:

### 1. Customer Experience
* Click **Customer** in the header pill.
* Search for `Location = Thiruvarur`, `Date = 2026-12-15`, `Category = Wedding Hall`.
* Toggle **"Show Available Only"**: Notice how halls booked or blocked on 15 Dec 2026 are filtered out!
* Click **View Details** on any hall (e.g. *Royal Cauvery Grand Mahal*).
* Inspect the interactive availability calendar (Green = Available, Red = Booked, Gray = Blocked).
* Click **Send Booking Enquiry**: Fill out the form and submit. You will receive an instant reference number (e.g. `HV-2026-XXXX`).
* Go to **Profile** or **Bookings** in the navbar to review your submitted enquiry.

### 2. Vendor Experience
* Click **Vendor** in the header pill (or navigate to `/vendor`).
* Check the KPI overview: Total enquiries, pending reviews, confirmed dates.
* Open the **Availability Calendar Manager**: Click on any date to cycle its status (`Available` → `Booked` → `Blocked`). Notice how this updates live customer searches immediately!
* Switch to the **Customer Enquiries** tab: Click **Accept & Confirm** or **Decline** on customer requests.
* Switch to **Edit Business Profile**: Update venue pricing, capacity, and descriptions.

### 3. Admin Experience
* Click **Admin** in the header pill (or navigate to `/admin`).
* Check platform metrics.
* In the **Vendors** tab:
  * Click **Add Demo Vendor** to create a new hall or service.
  * Click the **Edit** icon on any vendor to modify prices or facilities.
  * Click the **Trash** icon to delete a vendor.
  * Click **Reset Demo Data** if you ever wish to restore the factory seed listings.
* Audit all platform bookings across all customers and vendors.

---

## 🌐 How to Connect to GitHub & Push Code

Follow these steps to initialize a Git repository and push it to GitHub:

1. **Initialize Git in the project root**:
   ```bash
   cd "c:\Users\WELCOME\Documents\Wedding Project"
   git init
   ```

2. **Create a `.gitignore` file** (standard for Vite/React):
   ```
   node_modules
   dist
   dist-ssr
   *.local
   .DS_Store
   ```

3. **Stage and commit all files**:
   ```bash
   git add .
   git commit -m "feat: Initial release of Haventra Wedding Planner MVP"
   ```

4. **Create a new repository on GitHub**:
   * Go to [GitHub.com/new](https://github.com/new).
   * Name the repository `haventra-wedding-planner`.
   * Keep it Public or Private as preferred.
   * Do **not** initialize with README or .gitignore (we already have them).

5. **Link and push to GitHub**:
   ```bash
   git remote add origin https://github.com/<YOUR_GITHUB_USERNAME>/haventra-wedding-planner.git
   git branch -M main
   git push -u origin main
   ```

---

## 🚀 How to Deploy to Netlify

Haventra includes ready-to-deploy Netlify configurations (`netlify.toml` and `public/_redirects`).

### Method 1: Connect via GitHub (Continuous Deployment — Recommended)
1. Log in to [Netlify](https://app.netlify.com/).
2. Click **"Add new site"** → **"Import an existing project"**.
3. Select **GitHub** and choose the `haventra-wedding-planner` repository.
4. Netlify will automatically detect the build settings from `netlify.toml`:
   * **Build command**: `npm run build`
   * **Publish directory**: `dist`
5. Click **Deploy Haventra**. Your live URL will be generated within minutes!

### Method 2: Deploy via Netlify CLI (Direct)
1. Install Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```
2. Build the project:
   ```bash
   npm run build
   ```
3. Deploy:
   ```bash
   netlify deploy --prod --dir=dist
   ```

---

## 🗄️ How Demo Data is Stored & How to Replace It

### Where Demo Data is Stored
* Sample vendors and demo calendar records are located in:
  [`src/data/demoVendors.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/data/demoVendors.ts)
* Categories are located in:
  [`src/data/categories.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/data/categories.ts)
* Tamil Nadu locations are located in:
  [`src/data/locations.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/data/locations.ts)

### How to Replace Demo Data with Real Vendors
1. **Option A: Via Admin Dashboard UI**:
   * Open `/admin` in your browser.
   * Click **Add Demo Vendor** to add real vendors directly through the form.
2. **Option B: In Source Code**:
   * Open [`src/data/demoVendors.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/data/demoVendors.ts).
   * Replace the entries in the `DEMO_VENDORS` array with real vendor information.
   * Change `isDemo: true` to `isDemo: false` when real businesses are onboarded.

---

## 🔌 How Supabase Can Be Connected Later

The application has been engineered specifically to make the migration to Supabase seamless without rewriting UI components.

### 1. Database Schema Contracts Already Prepared
The exact PostgreSQL table schema definitions are documented in:
[`src/types/supabase.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/types/supabase.ts)

Future tables map directly:
* `users` ↔ Customer, Vendor, and Admin accounts
* `vendors` ↔ Vendor listings
* `categories` ↔ Service categories
* `locations` ↔ Geographic hubs
* `vendor_availability` ↔ Date availability records (`date`, `status`, `notes`)
* `bookings` / `enquiries` ↔ Customer booking requests
* `reviews` ↔ Customer reviews (for future phase)

### 2. Connecting the Supabase Client
When ready to connect:
1. Install Supabase client:
   ```bash
   npm install @supabase/supabase-js
   ```
2. Create `.env` in the project root:
   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. In `src/services/vendorService.ts`, replace the `getStorageItem` calls with Supabase queries:
   ```typescript
   import { createClient } from '@supabase/supabase-js';
   import { Database } from '../types/supabase';

   export const supabase = createClient<Database>(
     import.meta.env.VITE_SUPABASE_URL,
     import.meta.env.VITE_SUPABASE_ANON_KEY
   );

   // Example: Fetch all vendors
   export const getVendors = async () => {
     const { data, error } = await supabase.from('vendors').select('*');
     return data;
   };
   ```
Because the UI components only talk to `vendorService`, `availabilityService`, and `bookingService`, no page or component changes are required!

---

## 🌐 Adding Tamil Language Support Later

All primary UI strings are centralized in [`src/utils/i18n.ts`](file:///c:/Users/WELCOME/Documents/Wedding%20Project/src/utils/i18n.ts).
The `translations.ta` object is already seeded with Tamil labels (e.g. திருமண மண்டபம், பார்ட்டி ஹால், கிடைக்கும், முன்பதிவு செய்யப்பட்டது).
To enable bilingual toggling, simply add a language switch button that calls `setLanguage('ta')`.

---

© 2026 HAVENTRA Wedding Planner. Built for Tamil Nadu weddings.
