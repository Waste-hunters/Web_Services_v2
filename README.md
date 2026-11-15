# Wastrica Web Services (Admin, District, Company, Organization, Buyer & Developer Portals)

Wastrica AI-powered waste intelligence platform (*"Know your waste, grow your value."*). Built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS 4.

---

## Quick Start

```bash
npm install
npm run dev
# runs on http://localhost:3000
```

> Optional environment variables (create `.env.local`):
> - `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: enables live Google Maps inside Bin Area Management and Bins Management (falls back seamlessly to a built-in interactive Rwanda SVG map when omitted).
> - `NEXT_PUBLIC_MOCK_ERRORS=true`: simulates a 5% API failure rate in `lib/api/*` for testing error/retry states.

---

## Demo Login Credentials

### Upgraded Admin Portal (`/admin`)
| Scenario | Email | Password | Notes |
|----------|-------|----------|-------|
| **Admin (Eric Mugisha)** | `admin@wastrica.rw` | `Admin@12345` | Full access to `/admin/*` |
| **First-login Forced Password Change** | `pending.admin@wastrica.rw` | `Admin@12345` | Redirects immediately to `/auth/change-password?forced=1` |

### Upgraded Company Portal (`/company` — Kigali Green Collect Ltd)
| Scenario | Email | Password | Notes |
|----------|-------|----------|-------|
| **Company Manager (Aline Uwase)** | `company@wastrica.rw` | `Company@12345` | Full access to `/company/*` across Gasabo, Kicukiro, Nyarugenge, and Bugesera |
| **Legacy Company Alias** | `agruin@wastrica.com` | `12345678` | Routes to the same upgraded Company Portal session |

### Upgraded District / Sector Portal (`/district` — Kimironko Sector, Gasabo)
| Scenario | Email | Password | Notes |
|----------|-------|----------|-------|
| **Sector Officer (Claudine Mukamana)** | `district@wastrica.rw` | `District@12345` | Full access to `/district/*` for Kimironko Sector |
| **Legacy District Alias** | `agruni@wastrica.io` | `12345678` | Routes to the upgraded District Portal session |
| **Admin-Created District Users** | Created in `/admin/users` | `District@12345` or `Admin@12345` | Supports forced `/auth/change-password?forced=1` on first login |

### Upgraded Organization Portal (`/organization` — Umutuzo Grand Hotel)
| Scenario | Email | Password | Notes |
|----------|-------|----------|-------|
| **Primary Organization (Amina Ingabire)** | `organization@wastrica.rw` | `Organization@12345` | Full access to `/organization/*` (Umutuzo Grand Hotel, 120 rooms, Kimironko Sector, Gasabo District, Verified) |
| **Pending Verification Org User** | `neworg@wastrica.rw` | `Organization@12345` | Kigali Logistics Hub Ltd — pending verification state for testing warning banners and locked selling |
| **Legacy Organization Alias** | `serenahotel@wastrica.io` | `12345678` | Routes to the Organization Portal session |

### Existing Portal Demo Accounts (Preserved)
| Role | Email | Password |
|------|-------|----------|
| District admin | `agruni@wastrica.io` | `12345678` |
| Organization (Serena Hotel) | `serenahotel@wastrica.io` | `12345678` |
| Developer | `dev@wastrica.io` | `12345678` |

Organizations can also **register** at `/auth/register`.

---

## Company Portal Architecture & Inferred Rules (`/company`)

- **Audit & Generalized Shell**: `docs/company-portal-audit.md` maps shared Admin primitives, the configurable `PortalSidebar` / `PortalTopbar` shell, and extended `lib/mock/store.ts` slices (`companyDrivers`, `companyCollections`, `companyRoutes`, `companyHotspots`, `companyShifts`, `companyNotifications`).
- **Admin <-> Company Live Sync**: Verifying or deactivating **Kigali Green Collect Ltd (`comp-002`)** inside `/admin/companies` immediately surfaces an amber verification lock or red read-only banner inside `/company/*`.
- **Routes**:
  - `/company` — Live Operations Dashboard (5s simulation paused when tab is hidden), 6 sparkline KPI cards, 7d/30d/6m `StackedBarChart` with clickable stream legend, `Collection status` donut (`90 Today`), interactive `RegionMap`, 7 ranked `Waste hotspots`, inline `DriverSelect` + Undo toast + `Auto-assign all` preview, and `Drivers on duty`.
  - `/company/collections` — Multi-tab List / Kanban Board / Weekly Calendar manager with bulk actions, 520px `CollectionDrawer`, and `ScheduleCollectionDialog` (`Select all >= 80%` bin shortcut).
  - `/company/drivers` & `/company/drivers/[id]` — 24-driver directory (Table/Card views), off-duty active collection reassign guard, interactive Mon–Sun `ShiftGrid`, performance leaderboard, and driver stop timeline.
  - `/company/routes` — Corridor planner, interactive `RouteMap` polyline preview, `SortableStopList` stop reordering, nearest-neighbor route optimizer preview, and `Stepper` route creation wizard.
- **Inferred Rules (Not Specified in System Architecture)**:
  - **Hotspot Detection Rule**: An area is flagged when average smart-bin fill `>= 75%` or when `>= 2` overflows occur in the trailing 7 days.
  - **Shift Coverage Demand Threshold**: `ShiftGrid` highlights any day where fewer than `12` active drivers are scheduled (`Morning` or `Afternoon`).
  - **Driver Composite Score Formula**: `50% On-Time Rate + 30% Completion Rate + 20% Stop Speed Efficiency` (`100` at `<= 20 min`, scaled down by `2 pts/min`).
  - **Route Optimizer Heuristic**: Nearest-neighbor TSP greedy ordering with a `-0.35 km` priority weighting for stops at `>= 80%` fill, computing road-adjusted distance savings without invoking paid Google Directions API.

---

## District (Sector) Portal Architecture & Inferred Rules (`/district`)

- **Audit & Cross-Portal Event Bus**: `docs/district-portal-audit.md` documents reused primitives, `PortalSidebar` / `PortalTopbar` shell integration, `lib/mock/districtSeed.ts` slices, and `lib/events/bus.ts` (`district:*`, `company:collection_status_changed`, `admin:user_created`).
- **Routes**:
  - `/district` — Sector Dashboard with automated 4-card KPI slideshow, Revenue/Payment Rate toggle `AreaChart`, Payment Status `DonutChart`, Zone Performance `DataTable`, and Overdue Alerts.
  - `/district/payers` & `/district/payers/[id]` — Payer registry (single registration + CSV batch import), Payment recording with receipt generation, Table/By-Zone views, SMS/Email reminders, and Payer detail page.
  - `/district/collections` — Link scheduled Company pickups to Kimironko payers, verify payment before pickup, apply/clear overdue holds, and sync completion status with `/company/collections`.
  - `/district/reports` — Generate Payment Summary, Collection Log, Overdue Audit, and Zone Analytics reports with CSV export.
  - `/district/notifications` — Filterable sector alerts (Overdue, Reminders, Collections) synced with the sidebar badge and topbar bell.
  - `/district/settings` — Sector tariff, grace period, auto-hold, payment-before-pickup gate, and reminder schedule configuration.
- **Inferred Rules (Not Specified in System Architecture)**:
  - **Automatic Collection Hold Threshold**: Accounts overdue by `>= 15 days` (configurable in `/district/settings`) automatically receive a pickup hold that blocks linked collections until payment is recorded or the hold is manually lifted.
  - **Payment-Before-Pickup Gate**: When enabled in `/district/settings`, collections cannot be marked `Completed` unless `paymentVerified === 'verified'`.
  - **Receipt & Reminder Defaults**: Payment receipts follow `RCP-KIM-XXXX`, and reminder dispatches append an auditable entry to `districtNotifications`.

---

## Organization Portal Architecture & Inferred Rules (`/organization`)

- **Audit & Shared Shell**: `docs/organization-portal-audit.md` details reuse of municipal tokens (`#0E7A4F`), `PortalSidebar` with role pill `ORGANIZATION`, unread inquiries badge, topbar search & notifications, and deterministic seed slices in `lib/mock/organizationSeed.ts`.
- **Cross-Portal Event Bus Integration**:
  - `org.registered`: Emitted from `/auth/register`; triggers admin pending verification alert in `/admin/alerts`.
  - `org.verified` & `org.rejected`: Emitted from `/admin/users` user details drawer; unlocks or locks marketplace selling and smart bin requests in `/organization/*`.
  - `bin.requested`: Emitted from `/organization/settings` (Locations & Smart Bins); surfaces alert for municipal logistics in `/admin/alerts`.
  - `bin.assigned`: Emitted when admin links a bin to an organization in `/admin/bins`; deploys telemetry to `/organization/settings`.
  - `payer.statusChanged`: Emitted from `/district/payers` when payment status changes (overdue vs paid); renders or clears the collection-fee warning banner in `/organization/*`.
  - `inquiry.confirmed` & `sale.completed`: Emitted from `/organization/listings`; appends trade to sales ledger and updates realized revenue.
- **Routes**:
  - `/organization` — Enterprise Dashboard: 6 KPI cards, 5-second live smart bin telemetry simulation (`useSmartBinSimulation`), 14-day daily stacked bar generation chart, composition snapshot donut, live activity table with thumbnail inspection dialog, REMA score snapshot, and marketplace trading highlights.
  - `/organization/analytics` — 5-tab analytics suite (`Overview`, `Streams & Diversion` with `StreamFlow`, `Trends & Heatmap` with 7x24 diurnal intensity grid, `AI Insights` with `InsightCard`, and `Sensor Activity Log` with misclassification error reporting).
  - `/organization/sell` — 4-step marketplace listing wizard with subtype cascades, grade/contamination sliders, volume pricing, `PhotoDropzone`, and sticky live `ListingCard` buyer preview.
  - `/organization/listings` — 3-tab portal: `Listings` (Card/Table views + detail drawer + status toggle), `Inquiries` (2-pane negotiation inbox with `InquiryThread`, official offer cards, counter-offer modal, and quick reply chips), and `Sales` (completed trades ledger and PDF waybill export).
  - `/organization/compliance` — REMA Environmental Compliance Center: `Overview` with radial `ScoreGauge` (87/100, Band Good) and 4-factor scoring breakdown, `Obligations` tracker with legal references and evidence attachment dialog, `Reports` with print-ready (`window.print()`) `ReportPreview` document view and mock REMA API submission, and `Automation` settings.
  - `/organization/settings` — 7-section settings center: Organization Profile, Locations & Smart Bins (request container modal), Team Management (roles: admin, manager, viewer), Public Marketplace Profile, Sustainability Targets, Municipal Collection (Gasabo District payer link & collection schedule), and Preferences (EN/RW + Dark/Light theme).
  - `/auth/register` — Split-screen 2-step organization registration with TIN/RDB validation, password strength meter, and compliance acknowledgment.
- **Inferred Rules (Not Specified in System Architecture)**:
  - **Compliance Score 4-Pillar Formulation**: `Diversion Rate (35 pts) + Segregation Accuracy (30 pts) + Regulatory Obligations Met (20 pts) + Hazardous Material Manifest Custody (15 pts) = 100 max score`.
  - **Verification Gate**: While an organization's status is `pending`, banner alerts inform the manager that public marketplace selling and bin requests are queued until municipal clearance.
  - **Collection-Fee Warning Gate**: When the linked Gasabo District commercial payer is in `overdue` status, an alert banner warns facility management that municipal collection service is subject to hold.

---

## Admin Portal Upgrade Architecture (`v3`)

- **Audit & Mapping**: Full route audit and before/after checklist recorded in `docs/admin-upgrade-audit.md`.
- **Routes**:
  - `/auth/login` & `/auth/change-password` — Split topographic sign-in, EN/RW toggle, forgot-password dialog, password strength meter, and first-login guard.
  - `/admin` — Dashboard with 6 sparkline KPI cards, 6-month User Growth `AreaChart`, Users by Role `DonutChart`, Top Districts `BarList`, Open Alerts feed, and quick-create dialogs.
  - `/admin/users` — 1,248 seeded accounts across 30 Rwandan districts, URL-synced filters, CSV export, bulk status updates, 480px `UserDetailsDrawer`, District User creation with one-time `CredentialsDialog`.
  - `/admin/companies` & `/admin/companies/[id]` — 41 waste collection companies, RDB verification workflow, waste-stream chips, type-name deactivation confirmation, 6-month collections `BarChart`, and driver roster.
  - `/admin/areas` — 214 bin areas across 30 districts with dependent Sector filters, List/Map toggle, inline status switches, and interactive map coordinate picker.
  - `/admin/bins` — 1,962 smart bins with fill-level bars, bulk area assignment, auto-generated bin code preview, and telemetry detail drawer with 24h fill sparkline.
  - `/admin/alerts` — Real-time system alerts (7 open + 18 historical) with Acknowledge/Resolve workflows synced live with the sidebar badge and topbar notification bell.
  - `/admin/settings` — Tabbed system settings (General, Security, Alerts & Thresholds, Roles & Permissions matrix, Maps, Appearance/Dark Mode) + Reset Mock Store utility.
- **Mock API & Persistence**: Deterministic seeded PRNG (`mulberry32(2025)`) in `lib/mock/seed.ts` + reactive `localStorage` store in `lib/mock/store.ts`, fronted by async `lib/api/*.ts` endpoints annotated with `TODO(backend)` comments.
- **Assumptions**:
  - Single-session frontend demo without an active backend; Admin mock mutations persist locally in `localStorage` and can be restored anytime under **System Settings -> Reset mock data**.
  - Zero-extra-dependency native SVG/React primitives, charts, and Rwanda fallback map are used alongside the existing `package.json` stack (`next`, `react`, `framer-motion`, `lucide-react`, `@react-google-maps/api`).

---

## Project Structure

```
Web-Services/
├── app/
│   ├── page.tsx                        # Landing page
│   ├── about/page.tsx                  # About Wastrica
│   ├── how-it-works/page.tsx           # Features & platform overview
│   ├── pricing/page.tsx                # Pricing tiers
│   ├── faq/page.tsx                    # FAQ
│   ├── contact/page.tsx                # Contact form
│   ├── auth/login/page.tsx             # Portal login
│   ├── layout.tsx                      # Root layout & metadata
│   ├── globals.css                     # Tailwind base styles
│   ├── district/
│   │   ├── page.tsx                    # District dashboard
│   │   ├── smart-bins/page.tsx         # Sector-level smart bin overview
│   │   ├── regions/page.tsx            # Regional management
│   │   ├── companies/page.tsx          # Company management
│   │   └── reports/page.tsx            # Reports and analytics
│   ├── company/
│   │   ├── page.tsx                    # Company dashboard
│   │   ├── collections/page.tsx        # Collection management
│   │   ├── drivers/page.tsx            # Driver management
│   │   └── routes/page.tsx             # Route management
│   └── buyer/
│       ├── page.tsx                    # Buyer marketplace dashboard
│       ├── companies/page.tsx          # Browse waste sellers
│       └── inquiries/page.tsx          # Purchase inquiries
│
├── components/
│   ├── Sidebar.tsx                     # Navigation sidebar (role-aware, with logout)
│   ├── StatsCard.tsx                   # Metric card with mini chart
│   ├── DistrictMap.tsx                 # District-level waste map
│   ├── WasteMap.tsx                    # Company-level collection map
│   ├── WasteTrends.tsx                 # Monthly trends bar chart
│   ├── RegionalBreakdown.tsx           # Donut chart by region
│   ├── CompanyPerformance.tsx          # Company rankings
│   ├── WasteHotspots.tsx               # Priority areas list
│   ├── DriverAssignment.tsx            # Driver assignment form
│   ├── SmartBinOverview.tsx            # Sector-level bin metrics (aggregated)
│   └── SectorWasteTable.tsx            # Sortable sector table + assign modal
│
├── lib/
│   └── api.ts                          # Typed API client (all fetch calls)
│
├── public/
│   ├── login-image.png
│   └── logo.png
│
├── .env.local                          # NEXT_PUBLIC_API_URL
└── next.config.ts
```

---

## Pages and Their Backend Calls

### Login (app/page.tsx)
| Action | Method | Path |
|--------|--------|------|
| Sign in | POST | /Login |

Demo credentials short-circuit the API call and route directly to /district or /company.

---

### District Dashboard (app/district/page.tsx)
| Data | Method | Path |
|------|--------|------|
| Overview stats + sector list | GET | /api/district/overview?district=Kigali |

Falls back to static demo data when the token is demo_district_token.

---

### Smart Bins (app/district/smart-bins/page.tsx)
Shows aggregated sector-level metrics — not individual bins.
Each sector is shown as one card with total weight, average fill level, and waste type breakdown.

| Data | Method | Path |
|------|--------|------|
| Sector aggregates | GET | /api/district/sectors?district=Kigali |

Falls back to generated demo data.

---

### Regions (app/district/regions/page.tsx)
Static data only — integration pending.
When integrated, should call GET /api/district/sectors.

---

### Companies (app/district/companies/page.tsx)
Static data only — integration pending.
When integrated, should call GET /api/district/available-companies.

---

### Reports (app/district/reports/page.tsx)
Static data only — integration pending.
When integrated, should call GET /api/district/analytics.

---

### Company Dashboard (app/company/page.tsx)
| Data | Method | Path |
|------|--------|------|
| Collection + driver stats | GET | /api/collections/company/stats |

Falls back to static demo data.

---

### Collections (app/company/collections/page.tsx)
| Data | Method | Path |
|------|--------|------|
| Collection list | GET | /api/collections/company |

Falls back to static demo data.

---

### Drivers (app/company/drivers/page.tsx)
| Data | Method | Path |
|------|--------|------|
| Driver list | GET | /api/drivers |
| Add driver | POST | /api/drivers |

Falls back to static demo data.

---

### Routes (app/company/routes/page.tsx)
Static data only — integration pending.
When integrated, should call GET /api/drivers/:driverId/collections.

---

## API Client (lib/api.ts)

All backend calls go through typed functions in lib/api.ts. Every function:
- Reads NEXT_PUBLIC_API_URL from the environment
- Attaches the Authorization: Bearer token header
- Throws on non-2xx responses

```ts
import { getDistrictOverview, getCompanyDrivers, addDriver } from '@/lib/api';

const data = await getDistrictOverview(token, 'Kigali');
const { drivers } = await getCompanyDrivers(token, 'available');
await addDriver(token, { fullName: 'Jean', email: '...', phoneNumber: '...', licenseNumber: '...' });
```

---

## Backend Endpoint Coverage

All endpoints the web portals need are implemented in the backend.

| Portal | Feature | Backend path |
|--------|---------|-------------|
| District | Overview | GET /api/district/overview |
| District | Sector data | GET /api/district/sectors |
| District | Analytics | GET /api/district/analytics |
| District | Available companies | GET /api/district/available-companies |
| District | Assign company | POST /api/district/assign-company |
| District | Collections view | GET /api/district/collections |
| Company | Dashboard stats | GET /api/collections/company/stats |
| Company | Collections list | GET /api/collections/company |
| Company | Collection detail | GET /api/collections/:id |
| Company | Cancel collection | POST /api/collections/:id/cancel |
| Company | Driver list | GET /api/drivers |
| Company | Add driver | POST /api/drivers |
| Company | Assign driver | POST /api/drivers/assign |
| Company | Start collection | POST /api/drivers/collections/:id/start |
| Company | Complete collection | POST /api/drivers/collections/:id/complete |

---

## Pages with Static Data (integration pending)

| Page | Backend endpoint to use |
|------|------------------------|
| district/regions | GET /api/district/sectors |
| district/companies | GET /api/district/available-companies |
| district/reports | GET /api/district/analytics |
| company/routes | GET /api/drivers/:driverId/collections |

---

## Auth Flow

1. User submits login form -> POST /Login
2. Token stored in localStorage as wastrica_token
3. Role stored as wastrica_role (district or company)
4. All API calls read the token from localStorage and pass it as Authorization: Bearer token
5. Demo tokens (demo_district_token, demo_company_token, demo_buyer_token) skip the API and load static data
6. Logout clears localStorage and redirects to /

---

## Sidebar Navigation

Sidebar.tsx renders different menu items based on the role prop and includes a logout button at the bottom.

District role:
- Dashboard -> /district
- Smart Bins -> /district/smart-bins
- Regions -> /district/regions
- Companies -> /district/companies
- Reports -> /district/reports

Company role:
- Dashboard -> /company
- Collections -> /company/collections
- Drivers -> /company/drivers
- Routes -> /company/routes

Buyer role:
- Dashboard -> /buyer
- Browse Sellers -> /buyer/companies
- My Inquiries -> /buyer/inquiries

Organization role:
- Register -> /auth/register
- Dashboard -> /organization
- Analytics -> /organization/analytics
- Sell Waste -> /organization/sell
- My Listings -> /organization/listings
- Compliance -> /organization/compliance
- Settings -> /organization/settings

---

## Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| NEXT_PUBLIC_API_URL | Backend base URL | http://localhost:5000 |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript |
| Styling | Tailwind CSS 4 |
| Icons | Lucide React |
| HTTP | Native fetch via lib/api.ts |
| Auth | JWT stored in localStorage |
