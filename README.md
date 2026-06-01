# Wastrica  Web Services (District & Company Portals)

Wastrica AI-powered waste intelligence platform. Next.js 16 + TypeScript + Tailwind CSS 4 web dashboards for district administrators and waste collection companies.

---

## Quick Start

```bash
cd Web-Services
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:5000" > .env.local
npm run dev
# runs on http://localhost:3000
```

---

## Demo Login

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@wastrica.io | password |
| District admin | district@wastrica.io | password |
| Company | company@wastrica.io | password |
| Waste buyer | buyer@wastrica.io | password |
| Organization (hotel demo) | hotel@wastrica.io | password |

Organizations can also **register** at `/auth/register` (schools, hospitals, hotels, etc.).

These demo credentials bypass the backend and load static data so you can explore the UI without a running server.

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
