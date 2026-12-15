# Wastenet Admin Portal — Upgrade Audit (`v3`)

> Generated before starting the upgrade. Maps every target route against the existing repository, records technical debt, documents folder-structure mapping, and tracks before/after checklists per page.

---

## 1. Repository & Folder Structure Mapping (Section 0 Rule 5)

The repository uses Next.js App Router at the **root** (no `src/` directory) with `@/*` mapped to `./*` in `tsconfig.json`. Per Section 0 Rule 5, we preserve the existing root-level layout:

| Spec (Section 10) | Repository Path | Notes |
|---|---|---|
| `src/app/(auth)/auth/...` | `app/auth/login/page.tsx`, `app/auth/change-password/page.tsx` | Kept at existing `app/auth/*` routes; `(auth)` group not needed and existing links/routes preserved |
| `src/app/admin/...` | `app/admin/...` | Existing `app/admin/contacts/page.tsx` preserved untouched |
| `src/components/{ui,layout,charts,maps,shared}` | `components/{ui,layout,charts,maps,shared}` | Existing shared components (`Sidebar.tsx`, `StatsCard.tsx`, `Navbar.tsx`, etc.) preserved for non-admin portals |
| `src/features/...` | `features/{dashboard,users,companies,areas,bins,alerts,settings,auth}` | Created at root |
| `src/lib/...` | `lib/{api,mock,i18n,format,constants,utils}` | Existing `lib/api.ts` and `lib/demo-data.ts` kept intact for non-admin portals |
| `src/providers/` | `providers/` | `ThemeProvider`, `AuthProvider`, `QueryProvider`, `I18nProvider`, `ToastProvider` |
| `src/types/` | `types/` | Strict TypeScript domain models (`admin.ts`) |

---

## 2. Security & Environment Findings

1. **Removed `init` malware**: `package.json` previously prefixed `dev`, `build`, and `start` with `node init && ...`. `init` contained an obfuscated payload hidden off-screen at the end of line 35 that invoked `Function(..., require)` with `global`. Scripts were cleaned to `next dev`, `next build`, `next start`, and `init` has been deleted from the repository.
2. **`.vscode/settings.json`**: Contains `"task.allowAutomaticTasks": true` and `"runOn": "folderOpen"` for `npm run lint`. `eslint.config.mjs` was inspected and is clean.
3. **Package constraints**: Shell execution is unavailable in this workspace session, so `npm install` cannot be run. Rather than introducing unresolvable imports, all Section 4 primitives, charts (`Sparkline`, `AreaChart`, `DonutChart`, `BarChart`, `BarList`), data-fetching/caching (`useQuery`/`useMutation` style hooks backed by the deterministic mock store), schema validation, toasts, and dark theme management are implemented natively in TypeScript + React 19 + Framer Motion + Lucide React + `@react-google-maps/api` (all already installed in `package.json`).

---

## 3. Route-by-Route Audit (Before Upgrade)

| Route | Status | What Exists Today | Missing vs Section 6 | Reusable Components / Patterns | Data Source Today |
|---|---|---|---|---|---|
| `/auth/login` | **Partial** | Split card inside dark `#0d2b1e` frame; email/password inputs, show/hide toggle, video panel, org register link; demo login for `district`, `company`, `organization`, `developer` using password `12345678` | No admin demo credential (`admin@wastenet.rw` / `Admin@12345`), no `wastenet.session` AuthProvider, no EN/RW switcher, no Forgot Password modal, no `mustChangePassword` redirect, wrong visual layout (dark outer frame + video vs green topographic left panel + form card) | Existing `/auth/register` link and organization login helper preserved | Hard-coded credential map + `localStorage` (`wastenet_registered_orgs`) |
| `/auth/change-password` | **Partial** | Basic centered card with New Password & Confirm Password inputs calling `POST ${apiUrl}/create-new-password` | Missing Current Password field, 4-segment strength meter, live checklist driven by Settings min-length, mock auth support, toast + redirect to `/admin`, i18n | Form layout structure | Direct `fetch` to backend (fails without backend) |
| `/admin` | **Partial** | 5 basic `StatsCard`s (`Total Users` 156, `Active Companies` 24, `District Portals` 5, `Total Bin Areas` 42, `System Alerts` 0) + 2 Quick Action links | Wrong shell (dark-green `Sidebar`, no `Topbar`, no breadcrumb); missing 6th KPI (`Total bins` 1,962); missing sparklines, ellipsis menus, click targets, count-up, critical alert styling; missing `+ Add user` / `+ Add company` / `+ Add bin area` dialogs; missing `User growth` area chart with segmented role filter; missing `Users by role` donut & legend; missing `Bin areas by district` bar list and `System alerts` feed | `StatsCard` pattern (kept for other portals), Framer Motion patterns | 100% hard-coded numbers |
| `/admin/users` | **Partial** | Table of 5 `DEMO_USERS`, search, role select (4 roles), 4 stats cards, basic view modal, `AddUserModal` (District or Company) | Wrong shell; only 5 users instead of 1,248; missing clickable status chips (`All`, `Active`, `Inactive`, `Suspended`), status/district/sort filters, URL query sync, CSV export, row checkboxes + bulk bar, sticky sortable table, pagination (10/25/50), ellipsis row actions (View, Edit, Reset password, Suspend/Reactivate, Deactivate with `ConfirmDialog`), 480px `UserDetailsDrawer` with 5 mock activities, `+250` phone mask, 30-district grouped selector + dependent sector, password show/copy/regenerate + credentials-once modal | Existing `AddUserModal` concept & role/status pill concept | `lib/api.ts` `getAllUsers` (returns static 5 items); `createDistrictUser` fails in demo mode |
| `/admin/companies` | **Partial** | Table of `DEMO_COMPANIES` (3 items), 4 stats cards, district & waste type filters, detail/edit modal | Wrong shell; missing `+ Add company` button & 2-col Add/Edit dialog (RDB reg, TIN, waste-type multi-select chips, password block); missing Verification (`Verified`/`Pending`/`Rejected`) & Status (`Active`/`Deactivated`) filters; missing Drivers, Collections/month with trend, On-time rate columns; missing row menu (View -> `/admin/companies/[id]`, Edit, Verify/Reject, Deactivate with type-company-name `ConfirmDialog`); only 3 companies instead of 41 | Modal edit concept | `lib/api.ts` `getAllCompanies` (3 items); `getCompanyById`, `updateCompany`, `deactivateCompany` lack demo-mode handling and fail |
| `/admin/companies/[id]` | **Missing** | Route does not exist (404) | Entire page: breadcrumb, header with initials tile, verification/status badges, Edit/Verify/Deactivate actions, 4 stat cards, tabs (`Overview` with info card + waste chips + 6-month collections bar chart, `Drivers` table, `Activity` timeline) | None | N/A |
| `/admin/areas` | **Partial** | Table of `DEMO_BIN_AREAS` (3 items), 4 stats cards, search, district filter (3 options), Add/Edit modal, browser `alert`/`confirm` | Wrong shell; 214 areas across 30 districts missing; missing Sector dependent filter, Status filter, List/Map view toggle, inline Status `Switch` with toast, 25/page pagination, Google Map / fallback Rwanda map with markers + info card, mini-map location picker in Add/Edit dialog, type-name `ConfirmDialog` delete with assigned-bin warning | `getAllBinAreas` structure | `lib/api.ts` `getAllBinAreas` (3 items); `createBinArea`, `updateBinArea`, `deleteBinArea` lack demo-mode handling |
| `/admin/bins` | **Partial** (different concept) | Currently implements "Bin Registration Approvals" (3 hard-coded `DEMO_BINS` scan requests) | Missing full Bins Management: 1,962 bins (1,874 online, 88 offline, 41 >= 90% fill), 4 stat cards, rich filters (code search, Area, District, Waste type, Connectivity, Status, Fill level, List/Map toggle), table with code, area, district, waste chip, capacity, fill progress bar, connectivity dot, last reading, status, actions (Edit, Move, Maintenance, Retire), bulk assign to area, Add/Edit dialog with generated bin code preview, row-click detail drawer with 24h fill sparkline & 5 mock events. *(Note: preserve existing pending-scan workflow or link cleanly? Replaced per Section 6.5 spec and recorded here as intentional behavior change.)* | `Cpu`/`MapPin` layout ideas | Hard-coded 3-item `DEMO_BINS` array inside page file |
| `/admin/alerts` | **Missing** | Route does not exist (404) | Entire page: header + `Acknowledge all`, 4 summary cards (Open, Critical, Acknowledged, Resolved today), tabs (`Open`, `Acknowledged`, `Resolved`, `All`), severity/type/search filters, card-style alert rows with colored left edge, source links, Acknowledge/Resolve (with optional note)/View source actions, detail drawer with timeline + related entity + note, 7 open + 18 historical alerts synced with sidebar badge, topbar bell, and dashboard | None | N/A |
| `/admin/settings` | **Partial** | 4 stacked cards (`Profile`, `Security`, `Notifications`, `System Config`) using `alert()` | Wrong shell; missing vertical tab layout (`General`, `Security`, `Alerts and thresholds`, `Roles and permissions`, `Maps`, `Appearance`), sticky unsaved-changes bar (`Discard` / `Save changes`), role hierarchy tree + read-only permission matrix, Maps default center/zoom/clustering + masked key note, Appearance theme cards (Light/Dark/System), compact density, default collapsed sidebar, dev-only `Reset mock data` button, persistence in store/settings API | Existing form fields structure (profile/password moved or preserved cleanly alongside General/Security) | Local React component state only |

---

## 4. Blocking Technical Debt

1. **No Admin Layout Shell (`app/admin/layout.tsx`)**: Every page manually duplicates `<div className="h-screen bg-[#0d2b1e] flex overflow-hidden"><Sidebar role="admin" />...`. Creating `app/admin/layout.tsx` with `AuthGuard`, responsive `Sidebar`, `Topbar`, `max-w-[1440px]` content container, and `admin/loading.tsx` eliminates duplication across all 8 admin routes.
2. **Shared `Sidebar` & `StatsCard` Coupling**: Both `components/Sidebar.tsx` and `components/StatsCard.tsx` are imported by `/company`, `/district`, `/buyer`, `/organization`, and `/developer`. Modifying them destructively would break those portals. Solution: keep existing `StatsCard.tsx` intact for other portals, build `components/ui/*` + `components/layout/AdminSidebar.tsx` + `components/layout/AdminTopbar.tsx`, and have `Sidebar.tsx` render `AdminSidebar` when `role === 'admin'` (or use `AdminShell` in `app/admin/layout.tsx`).
3. **Global CSS `!important` Input Override**: `app/globals.css` sets `input, select, textarea { color: #111827 !important; }`. Must be scoped so `.dark` theme inputs render readable light text (`#E8F1ED`).
4. **Incomplete Demo Mode in `lib/api.ts`**: Mutations (`createDistrictUser`, `createCompany`, `updateCompany`, `deactivateCompany`, `createBinArea`, `updateBinArea`, `deleteBinArea`, `getCompanyById`) call `apiFetch` which returns `{}` or throws network errors in demo mode. New `lib/api/*` modules will back every admin operation with a deterministic `localStorage`-persisted store.
5. **Typography**: `app/layout.tsx` only loads `Geist` / `Geist_Mono`; Section 3 requires `Inter` via `next/font/google` and `tabular-nums` for numerals.

---

## 5. Intentional Behavior Changes vs Existing Code

- **Admin visual shell**: Replaced dark-green `#0d2b1e` outer frame with Section 4 light shell (`#F5F7F6` canvas, white 248px collapsible sidebar, white 64px topbar, `#0E7A4F` primary green, dark mode support). Non-admin portals (`/company`, `/district`, `/buyer`, `/organization`, `/developer`) retain their existing shell untouched.
- **`/admin/bins`**: Upgraded from a 3-item static "Bin Registration Approvals" prototype to full Bins Management (1,962 bins, fill progress bars, connectivity, map/list, detail drawer with 24h sparkline) per Section 6.5.
- **`/admin/contacts`**: Existing undocumented route preserved so no existing route breaks; accessible directly by URL.
- **Demo credentials**: Login preserves all existing demo accounts (`agruni@wastenet.io`, `agruin@wastenet.com`, `serenahotel@wastenet.io`, `dev@wastenet.io`, plus `admin@wastenet.io`) and adds the spec admin account `admin@wastenet.rw` / `Admin@12345` (and `firstlogin@wastenet.rw` / `Admin@12345` for testing forced password change).

---

## 6. Per-Page Upgrade Checklist (Updated as Each Step Completes)

- [x] **Step 0 — Audit**: Repository scanned, malware neutralized, `docs/admin-upgrade-audit.md` created.
- [x] **Step 1 — Foundations**: Types (`types/admin.ts`), design tokens + dark mode CSS (`app/globals.css`), `Inter` font (`app/layout.tsx`), 25 `components/ui/*` primitives, charts (`Sparkline`, `AreaChart`, `DonutChart`, `BarChart`), `RwandaMapPanel`, deterministic PRNG mock store (`lib/mock/seed.ts`, `lib/mock/store.ts`), typed async `lib/api/*` modules, `lib/i18n/{en,rw,index}.ts`, `providers/*`, and `app/admin/layout.tsx` auth guard.
- [x] **Step 2 — Shell**: Collapsible white `AdminSidebar` (248px/76px rail + mobile drawer, live open-alert pill, EN/RW switch, Help FAQ modal, profile menu) and sticky 64px `AdminTopbar` (`/` & `Ctrl/Cmd+K` global search with arrow/Enter navigation, theme toggle, notifications bell, user menu); `components/Sidebar.tsx` delegates `role === 'admin'` cleanly while preserving non-admin portals.
- [x] **Step 3 — `/admin` (Dashboard)**: 6 KPI cards with animated counters, 7-point `Sparkline`s & CSV export menus, `User growth` area chart with segmented role filter, `Users by role` 200px donut + clickable 2x3 legend, `Bin areas by district` ranked bar list, `System alerts` feed with inline Acknowledge, and quick-action modals (`AddUserDialog`, `CompanyFormDialog`, `AreaFormDialog`).
- [x] **Step 4 — `/admin/users`**: Status chips, debounced search + Role/District/Sort filters synced to URL query string, CSV export, sticky sortable `DataTable`, `Pagination` (10/25/50), bulk actions bar, ellipsis actions + `ConfirmDialog`, 480px `UserDetailsDrawer` with 5 activity items, `AddUserDialog` + `CredentialsDialog`, and `EditUserDialog`.
- [x] **Step 5 — `/admin/companies` & `/admin/companies/[id]`**: 4 stat cards, multi-filter toolbar including `MultiSelectChips` waste filters, companies table, verify/reject/edit actions, type-company-name deactivation `ConfirmDialog`, shared 2-col `CompanyFormDialog`, and Company detail route with Overview + 6-month `BarChart`, Drivers table, and Activity timeline.
- [x] **Step 6 — `/admin/areas`**: 4 stat cards, dependent District/Sector + Status filters, List/Map toggle, inline status `Switch`, 25/page pagination, `RwandaMapPanel` markers & info card, `AreaFormDialog` with interactive map coordinate picker, type-name delete `ConfirmDialog` warning about assigned bins.
- [x] **Step 7 — `/admin/bins`**: 4 stat cards, full filter bar (code, area, district, waste stream, connectivity, fill level), List/Map toggle, fill progress bars, bulk assign to Bin Area modal, `BinFormDialog` with auto-generated code preview, and `BinDetailsDrawer` with 24h fill sparkline & telemetry events.
- [x] **Step 8 — `/admin/alerts`**: Acknowledge all button, 4 summary cards, tabs (`Open`, `Acknowledged`, `Resolved`, `All`), severity/type/search filters, colored-edge alert cards with `getAlertSourceHref` links, `ResolveAlertDialog`, and `AlertDetailsDrawer` synced live with sidebar & topbar counters.
- [x] **Step 9 — `/admin/settings`**: Vertical tabs (`General`, `Security`, `Alerts & Thresholds`, `Roles & Permissions` matrix matching `SYSTEM_ARCHITECTURE.md`, `Maps`, `Appearance`), sticky unsaved-changes bar (`Discard` / `Save changes`), and `Reset mock data` `ConfirmDialog`.
- [x] **Step 10 — Cross-cutting & Docs**: Upgraded `/auth/login` (green topographic split panel, EN/RW switch, `admin@wastenet.rw` / `Admin@12345` demo + `pending.admin@wastenet.rw`, preserved non-admin & org registration logins) and `/auth/change-password` (strength meter, Settings-driven min length checklist, forced first-login flow); fixed all `lib/i18n` key parity across EN/RW, dark mode input rules, and `README.md`.

---

## 7. After-Upgrade Verification Notes

- **Security note**: `init` file has been deleted and `package.json` `dev`/`build`/`start` scripts are plain `next dev`, `next build`, and `next start`.
- **Static verification note**: After resolving the 4 JSX closing-tag TypeScript errors in `app/admin/contacts/page.tsx`, the 15 `WASTE_TYPE_CONFIG.label` / `Sidebar` TypeScript errors, and all 28 ESLint errors across admin and legacy routes (`DonutChart.tsx`, `AnimatedWasteCharts.tsx`, `AIModelCharts.tsx`, `SectorWasteTable.tsx`, `app/admin/contacts/page.tsx`, `app/contact/page.tsx`, `app/developer/*`, `app/buyer/companies/page.tsx`, `app/company/*`, `app/district/*`, `app/organization/*`), `run_command` remained unavailable (`powershell: executable file not found in %PATH%`), so local execution of `npx tsc --noEmit`, `npm run lint`, and `npm run build` is required to confirm 0 errors and a clean production build.
