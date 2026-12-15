# Wastenet District Portal — Repository Audit (`docs/district-portal-audit.md`)

Generated before upgrading and unifying the `/district` portal within the existing Next.js 16 App Router codebase (`Web_Services_v2`).

## 1. Existing `/district` Files Found
Legacy v1 pages already exist under `app/district/*` using the older `components/Sidebar.tsx`, `components/StatsCard.tsx`, and `@/lib/api` (`wastenet_token` localStorage auth):
- `app/district/page.tsx` (293 lines) — basic sector overview cards and recent payers table.
- `app/district/payers/page.tsx` (317 lines) — payer list, filter, and basic payment modal.
- `app/district/collections/page.tsx` (310 lines) — collection list and basic detail modal.
- `app/district/reports/page.tsx` (261 lines) — static report generator form.
- `app/district/notifications/page.tsx` (227 lines) — notification list with mark-read actions.
- `app/district/settings/page.tsx` (84 lines) — basic profile/password form.
- **Missing**: `app/district/layout.tsx` (auth guard, shared `PortalSidebar`/`PortalTopbar` shell, role scoping), `app/district/payers/[id]/page.tsx` (payer detail screen), and `lib/events/*` (cross-portal event bus).

**Migration Strategy**: Upgrade all six existing routes in place to use the shared Admin/Company shell and UI primitives, add `app/district/layout.tsx` and `app/district/payers/[id]/page.tsx`, and connect all data to `lib/mock/store.ts` + `lib/events/bus.ts`.

---

## 2. Reusable Pieces Across Admin & Company Portals

| Category | Existing Asset | Reuse Strategy |
| :--- | :--- | :--- |
| **Design Tokens & Typography** | `app/globals.css`, `app/layout.tsx` | Reuse exact `#01402E` dark forest green primary accent, `#F7F9F8` canvas, `#FFFFFF` cards, `#E6ECE9` borders, Outfit font, `tabular-nums`, and dark mode `#081510`/`#0D211A`. |
| **Shell Components** | `components/layout/PortalSidebar.tsx`, `PortalTopbar.tsx`, `AdminPageHeader.tsx` | Reuse directly via `DistrictSidebar.tsx` (`rolePill="SECTOR"`) and `DistrictTopbar.tsx` (page title only, search, bell popover, EN/KIN, theme toggle). |
| **UI Primitives** | `components/ui/{AdminStatCard,CompanyKpiCard,DataTable,Badge,Button,Select,Input,Tabs,SegmentedControl,Dialog,Drawer,ConfirmDialog,DropdownMenu,Avatar,ProgressBar,Pagination,EmptyState,Tooltip,Switch,Checkbox}.tsx` | Reuse directly across all `/district/*` pages and dialogs. |
| **Charts** | `components/charts/{AreaChart,BarChart,DonutChart}.tsx` | Reuse `AreaChart` (`#01402E` revenue/rate trend), `DonutChart` (payment status breakdown), and `BarChart` (zone performance & sector analytics). |
| **Store, Auth & i18n** | `lib/mock/store.ts`, `lib/mock/seed.ts`, `lib/api/auth.ts`, `providers/*`, `lib/i18n/{en,rw}.ts` | Extend `MockDatabase` with District slices (`districtPayers`, `districtPayments`, `districtCollections`, `districtReports`, `districtNotifications`, `districtSettings`) scoped to **Kimironko Sector, Gasabo District** (`Claudine Mukamana`). Add `district.*` EN/RW keys. |

---

## 3. Cross-Portal Event Bus & Minimal Patches (`lib/events/bus.ts`)

`lib/events` did not exist yet; created `lib/events/bus.ts` as a typed in-app event bus (`emitPortalEvent`, `subscribePortalEvent`, `getRecentPortalEvents`).

| Target File | Patch Applied | Purpose |
| :--- | :--- | :--- |
| `types/admin.ts` | Added `districtId?: string` and `sector?: string` to `AdminSession` | Scope District sessions to their assigned district & sector. |
| `lib/api/auth.ts` | Added `district@wastenet.rw` (`District@12345`) + dynamic lookup for Admin-created `district` users in `db.users` | Allow both demo officer Claudine Mukamana and Admin-provisioned district users to log in. |
| `app/auth/login/page.tsx` & `app/auth/change-password/page.tsx` | Route `session.role === 'district'` to `/district` | Seamless redirect after login or forced password change. |
| `lib/api/users.ts` | Emit `admin:user_created` when Admin creates a user | Connects Admin user creation to the shared event bus. |
| `lib/api/company/collections.ts` | Emit `company:collection_status_changed` and sync linked `db.districtCollections` status | Keep Company pickup execution and District collection tracking synchronized in real time. |
| `lib/mock/store.ts` & `lib/mock/seed.ts` | Hydrate District slices on fresh seed and existing `localStorage` databases | Zero data loss on existing Admin/Company browser state. |

