# Wastrica Company Portal — Repository Audit (`docs/company-portal-audit.md`)

Generated before building the upgraded `/company` portal within the existing Next.js 16 App Router codebase.

## 1. Existing `/company` Files Found
The repository already contains initial v1 stubs under `app/company/*` using the legacy `components/Sidebar.tsx` and `components/StatsCard.tsx`:
- `app/company/page.tsx` (209 lines) — basic collection stats, legacy map/hotspots/assignment widgets.
- `app/company/collections/page.tsx` (369 lines) — basic list filter table and modal using legacy `@/lib/api`.
- `app/company/drivers/page.tsx` (298 lines) — driver cards grid with add/assign modals.
- `app/company/routes/page.tsx` (204 lines) — basic local-state route list and create modal.
- **Missing**: `app/company/layout.tsx` (auth guard, shared portal shell, verification banner, live simulation) and `app/company/drivers/[id]/page.tsx` (driver detail screen).

**Migration Strategy**: Keep and upgrade all four existing routes in place within `app/company/`, add `app/company/layout.tsx` and `app/company/drivers/[id]/page.tsx`, and retire reliance on legacy `Sidebar` / `StatsCard` inside `/company/*` in favor of the generalized Admin shell and primitives.

---

## 2. Reusable Admin Pieces

| Category | Existing Asset | Reuse Strategy |
| :--- | :--- | :--- |
| **Design Tokens & Typography** | `app/globals.css`, `app/layout.tsx` | Reuse exact `@theme` / CSS variables (`#F7F9F8` page, `#FFFFFF` card, `#E6ECE9` border, `#01402E` dark forest green primary accent, `#E6F0EC` soft green highlight, Outfit font, `tabular-nums`, dark mode `#081510`/`#0D211A`). Extend with Company semantic status/waste tokens. |
| **Shell Components** | `components/layout/AdminSidebar.tsx`, `components/layout/AdminTopbar.tsx`, `components/layout/AdminPageHeader.tsx` | Extract configurable `components/layout/PortalSidebar.tsx` & `components/layout/PortalTopbar.tsx` accepting nav config, role pill, user card/menu, search handler, notification feed, and help FAQs. Keep `AdminSidebar` and `AdminTopbar` as thin wrappers so Admin appearance and behavior do not change. Reuse `AdminPageHeader` directly. |
| **UI Primitives** | `components/ui/{Button,IconButton,Badge,StatusDot,Avatar,SegmentedControl,Input,Select,MultiSelectChips,Switch,Checkbox,Dialog,Drawer,ConfirmDialog,DataTable,Pagination,Tabs,Tooltip,Popover,DropdownMenu,Skeleton,EmptyState,ErrorState,BarList,ProgressBar,AdminStatCard}.tsx` | Reuse directly across all `/company/*` screens. Add Sparkline support cleanly inside `AdminStatCard` or `components/ui/Sparkline.tsx`. |
| **Charts & Maps** | `components/charts/{AreaChart,BarChart,DonutChart}.tsx`, `components/maps/RwandaMapPanel.tsx` | Reuse `AreaChart`, `BarChart`, `DonutChart`. Add `StackedBarChart.tsx` and Kigali/Bugesera `RegionMap.tsx` + `RouteMap.tsx` (same `@react-google-maps/api` pattern with interactive SVG fallback when `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` is missing). |
| **State, Store & API** | `lib/mock/store.ts`, `lib/mock/seed.ts`, `lib/api/client.ts`, `lib/constants/admin.ts`, `types/admin.ts` | Extend `MockDatabase` cleanly with Company slices (`companyDrivers`, `companyVehicles`, `companyCollections`, `companyRoutes`, `companyHotspots`, `companyShifts`, `companyNotifications`) scoped to `comp-002` (**Kigali Green Collect Ltd**, districts `dist-gasabo`, `dist-kicukiro`, `dist-nyarugenge`, `dist-bugesera`), while reading verification & status live from `db.companies`. |
| **Providers & i18n** | `providers/{AuthProvider,I18nProvider,QueryProvider,ThemeProvider,ToastProvider}.tsx`, `lib/i18n/{index,en,rw}.ts` | Extend `AuthProvider` and `lib/api/auth.ts` + `app/auth/login/page.tsx` + `app/auth/change-password/page.tsx` to support `company@wastrica.rw` / `Company@12345` (`role: 'company'`). Reuse `ToastProvider` (already supports Undo `actionLabel`/`onAction`), `ThemeProvider`, `useMockQuery`, and `I18nProvider` (add `company.*` EN/RW keys). |

---

## 3. Dependency & Structure Mapping (vs Prompt Sections 3 & 10)
1. **Package Inventory (`package.json`)**:
   - Installed: `next@16.2.4`, `react@19.2.4`, `lucide-react@1.11.0`, `framer-motion@12.38.0`, `@react-google-maps/api@2.20.8`, `tailwindcss@^4`.
   - Offline sandbox constraint: `npm install` cannot run because shell package installation is unavailable in this environment. Rather than introducing unresolvable imports, all new Company charts/maps/interactive components follow the exact Admin architecture:
     - Data fetching/cache: `useMockQuery` (`providers/QueryProvider.tsx`) with reactive `subscribeStore` invalidation (zero `@tanstack/react-query` dependency needed).
     - Charts: pure SVG + Framer Motion (`StackedBarChart.tsx` alongside existing `AreaChart`, `BarChart`, `DonutChart`) instead of `recharts`.
     - Maps: `@react-google-maps/api` (already installed) + schematic SVG fallback (`RegionMap.tsx`, `RouteMap.tsx`) instead of `@vis.gl/react-google-maps`.
     - Drag-and-drop (`KanbanBoard`, `WeekCalendar`, `SortableStopList`): native HTML5 drag-and-drop + accessible button/keyboard move controls instead of `@dnd-kit/*`.
     - Dialogs/Toasts/Forms: existing `Dialog`, `Drawer`, `Popover`, `Tabs`, `Select`, `Switch`, `Tooltip`, and `ToastProvider` + custom strict TypeScript validation functions (matching `features/users`, `features/companies`, `features/bins` in Admin).
2. **Design System Consistency**:
   - Per prior workspace customization rules and Section 0 rules (2 & 3), the portal inherits Admin's exact `#01402E` dark green primary palette (hover `#012F22`, soft `#E6F0EC`, `#01402E` sidebar with transparent glassy active selector, Outfit font, `rounded-md` header controls) alongside the Company semantic palette (`Pending #D97706`, `In progress #2563EB`, `Completed #16A34A`, `Delayed #DC2626`, `Cancelled #94A09A`, and waste-type colors).

---

## 4. New Primitives & Feature Slices to Add
- **New UI Primitives (`components/ui/`)**: `LiveIndicator.tsx`, `DriverSelect.tsx`, `KanbanBoard.tsx`, `WeekCalendar.tsx`, `ShiftGrid.tsx`, `SortableStopList.tsx`, `Timeline.tsx`, `Stepper.tsx`.
- **New Chart / Maps (`components/charts/`, `components/maps/`)**: `StackedBarChart.tsx`, `RegionMap.tsx`, `RouteMap.tsx`.
- **Domain Types & API (`types/company.ts`, `lib/api/company/*`)**: `dashboard.ts`, `collections.ts`, `drivers.ts`, `routes.ts`, `simulation.ts`.
- **Company Feature Modules (`features/company/`)**: Dashboard widgets, Collections schedule/drawer/modals, Drivers add/edit/assign dialogs, Routes optimizer wizard & detail cards.
- **Documentation & Assumptions**: Documented in `README.md` / `docs/company-portal-audit.md` for anything inferred (hotspot rules, weekly shift grid coverage threshold, route optimizer savings estimate & scoring).

