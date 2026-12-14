# Portal pages: what is live and what was left out

The `dev` branch has the designed portal pages, but they run on a mock store. `main` runs on the
real backend. This file records, page by page, how the two were brought together.

Every portal page now uses the `dev` look: the sidebar with icons, a page header with breadcrumbs,
KPI cards, tables with the dark green header, status badges, and proper empty and loading
states. The shared pieces are:

- `components/layout/PageHeader.tsx`, `components/ui/KpiCard.tsx`, `Badge.tsx`, `EmptyState.tsx`
  and the bar and donut charts (taken from `dev`).
- `components/backend/ResourcePanel.tsx`: the generic table used by most pages.
- `components/backend/StatusBadge.tsx`: which status value gets which colour.
- `lib/backend/navigation.ts`: sidebar order, labels and icons.

Legend:
- **Custom**: a hand-built page, with layout ported from `dev` and data from the API.
- **Shared**: rendered from `lib/backend/features.ts` with the shared design.
- **Merged**: folded into another page.

## Collector (`/company`)

| Page | State | Backend |
| --- | --- | --- |
| Dashboard | Custom | collections, drivers, portal summary |
| Collections | Shared, with a driver column | `/v1/collector/current/collections` |
| Drivers | Custom, with **Invite to app**, resend, cancel, edit, archive | drivers, driver-invitations, account-invitations |
| Driver details | Shared | `/drivers/{id}` |
| Routes | Shared | `/v1/collector/current/routes` |
| Reports, Settings | Shared | reports, settings |

Left out of the `dev` dashboard because the backend has no data for them: hotspot map, fill-level
hotspots, the on-time-rate trend, "auto-assign by proximity" and month-on-month percentages. The
driver shift grid is not ported: shifts can still be entered in the driver form.

## Organization (`/organization`)

All pages are Shared: dashboard, locations, bins, IoT devices, measurements, alerts, analytics,
sell waste, marketplace, compliance, team and settings. Onboarding is reached from the dashboard
banner, not the sidebar.

Next to port as Custom: the dashboard and analytics, using `/analytics/waste-summary` for real
charts. The `dev` charts for diversion trends and CO₂ need data the backend does not keep yet.

## District (`/district`)

All Shared. **Assign company** is merged into **Service areas**: both used the same
`/service-areas` endpoint, and the collector is set by editing an area. The old URL redirects.

## Buyer (`/buyer`)

All Shared: marketplace, sellers, inquiries and orders, analytics and settings. The `dev`
spending charts can be built from real orders when this portal is ported.

## Platform admin (`/admin`)

All Shared: businesses, accounts, districts and areas, bins, alerts, contact messages, audit trail
and settings. The `dev` user-growth and users-by-role charts are left out: there is no history
endpoint for them.

## Developer (`/developer`)

All Shared: overview (service health, model registry, training requests), API and integrations,
incidents and feedback. The `dev` model charts (loss curve, confusion matrix, accuracy and latency
graphs) and the live log stream are left out because the backend has no data for them.

## Suggested order for the rest

1. Organization dashboard and analytics.
2. District dashboard and payers.
3. Buyer marketplace and inquiries (listing cards, the inquiry thread).
4. Admin dashboard and businesses.
5. Developer overview.
