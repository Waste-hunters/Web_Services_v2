# Organization Portal Audit & Architecture Plan

**Generated**: November 14, 2026  
**Scope**: Wastenet Organization Portal (`/organization`), Shared Registration (`/auth/register`), Store & Event Bus Extensions, Cross-Portal Integrations.

---

## 1. Inventory of Reusable Codebase Pieces

| Layer | Existing Asset | Reusability in Organization Portal |
| :--- | :--- | :--- |
| **Tokens & Theme** | `app/globals.css`, Tailwind 4 `@theme` | Unified municipal & enterprise palette (`#0E7A4F` primary green, `#0B6741` hover, `#E6F4EC` soft green; dark mode `#0B1411` page, `#111C17` surface, `#1F2E27` border, `#E8F1ED` text, `#2DD4A0` accent). Outfit & Geist fonts, custom scrollbars without arrow buttons. |
| **Shell** | `PortalSidebar.tsx`, `PortalTopbar.tsx`, `AdminPageHeader.tsx` | Full reuse for `/organization` layout with role pill `ORGANIZATION`, collapsible sidebar, live notification popover, search, user dropdown (Amina Ingabire), help FAQs. |
| **UI Primitives** | `Button`, `IconButton`, `Badge`, `StatusDot`, `Avatar`, `SegmentedControl`, `Input`, `Select`, `Checkbox`, `Dialog`, `Drawer`, `ConfirmDialog`, `DataTable`, `Tabs`, `Tooltip`, `Popover`, `DropdownMenu`, `Skeleton`, `EmptyState`, `Stepper`, `Timeline` | 100% reusable directly from `components/ui/`. Meets strict design system specs. |
| **Charts** | `AreaChart`, `DonutChart`, `StackedBarChart`, `Sparkline` | Accessible SVG/Framer-motion charts in `components/charts/`. |
| **Store & Events** | `lib/mock/store.ts`, `lib/events/bus.ts` | Single in-memory + `localStorage` backed store with subscriber pattern. Event bus with typed subscriptions. |
| **Auth & Session** | `providers/AuthProvider.tsx`, `lib/api/auth.ts` | Multi-role session management (`admin`, `company`, `district`, and now `organization`). Automatic redirection by role. |
| **Localization** | `providers/I18nProvider.tsx`, `lib/i18n/` | Instant English/Kinyarwanda runtime switching. |

---

## 2. Status of Existing `/organization` & `/auth/register` Files

| Path | Current Status | Upgrade Strategy |
| :--- | :--- | :--- |
| `app/organization/page.tsx` | Legacy prototype page using outdated direct localStorage & non-shared layout | Replace completely with new comprehensive Dashboard (6 KPI cards, live 5s smart bin simulation, stacked bar waste generation, composition donut, recent activity log with thumbnail preview, compliance snapshot, marketplace card). |
| `app/organization/layout.tsx` | Missing | Create standard Organization Portal Layout utilizing `PortalSidebar`, `PortalTopbar`, `AuthProvider` session verification, verification banner, and collection-fee hold banner. |
| `app/organization/analytics/page.tsx` | Legacy prototype page with hardcoded dark sidebar wrapper | Upgrade to full 5-tab Analytics suite (`Overview`, `Streams`, `Trends`, `Insights`, `Log`) with synchronized URL query parameters, heatmap, and misclassification reporting dialog. |
| `app/organization/sell/page.tsx` | Missing | Create 4-step wizard with live sticky preview card, zod validation, material subtype cascades, quality grade/contamination sliders, volume pricing calculations, and draft auto-saving. |
| `app/organization/listings/page.tsx` | Missing | Create 3-tab listings management (`Listings` with Card/Table toggle and detail drawer, `Inquiries` 2-pane inbox with message thread and offer negotiation, and `Sales` ledger). |
| `app/organization/compliance/page.tsx` | Legacy prototype page | Upgrade to 4-tab compliance center (`Overview` with radial `ScoreGauge` and factor breakdown, `Obligations` tracker, automated `Reports` with print preview & mock REMA submission, and `Automation` settings). |
| `app/organization/settings/page.tsx` | Missing | Create vertical tabbed settings (`Organization Profile`, `Locations & Smart Bins` with request bin dialog, `Team`, `Marketplace Profile`, `Targets & Notifications`, `Waste Collection` linking to Company and District status, `Preferences`). |
| `app/auth/register/page.tsx` | Legacy partial form | Upgrade to unified split-screen registration with role selector (Organization selected, Buyer "Coming soon"), 2-step organization & account setup, strength meter, and `org.registered` event emission. |

---

## 3. New Primitives to Add in `components/ui/` & `components/shared/`

1. **`ScoreGauge.tsx`**: Radial banded compliance score gauge (0–100) with color segments (Excellent 90–100, Good 75–89, Needs Attention 60–74, At Risk <60).
2. **`StreamFlow.tsx`**: Horizontal outcome bar visualizing waste disposition (Sold, Recycled, Composted, Landfilled, Hazardous).
3. **`InsightCard.tsx`**: Performance insight card with plain-language title, quantifiable metrics, estimated monthly impact (kg/RWF), and direct navigation action.
4. **`ListingCard.tsx`**: Marketplace listing card with cover photo, waste type chip, volume/price indicators, inquiries badge, and quick action menu.
5. **`PhotoDropzone.tsx`**: Drag-and-drop image preview uploader (local object URLs) supporting up to 5 photos with cover selection.
6. **`InquiryThread.tsx`**: Two-way negotiation messaging pane with buyer verification, offer cards, quick reply pills, counter-offer dialog, and acceptance/decline flow.
7. **`ObligationList.tsx`**: Environmental obligation regulatory tracker with status pills, REMA references, and evidence attachment.
8. **`ReportPreview.tsx`**: Print-ready (`window.print()`) compliant REMA report summary document view.
9. **`WasteTypeChip.tsx`**: Consistent waste type badges matching semantic colors (Organic, Plastic, Paper, Glass, Metal, E-Waste, Hazardous).

---

## 4. Cross-Portal Patches Required (Section 7)

### 4.1 Admin Portal Patches
- **Users Table & Drawer (`app/admin/users/page.tsx` & user drawer)**: Support `organization` role users. When an organization user is selected, render a Seller Verification section (`Pending`, `Verified`, `Rejected` with reason) that emits `org.verified` / `org.rejected`, and an aggregate summary card.
- **Bins Management (`app/admin/bins/page.tsx` & bin dialog)**: Add an **Owner (Organization)** column, filter, and dropdown select in the bin assignment dialog emitting `bin.assigned`.
- **Alerts**: Handle `org.registered` (creates "Organization awaiting verification" alert) and `bin.requested` (creates "Bin requested by organization" alert).

### 4.2 District Portal Patches
- **Register Payer Dialog (`features/district/RegisterPayerDialog.tsx`)**: For business payers, add an optional "Link to organization account" dropdown.
- **Payer Detail (`app/district/payers/[id]/page.tsx`)**: Show an "Organization account" pill if linked. Emit `payer.statusChanged` when payment status changes (overdue vs paid) so the organization portal displays or clears the collection-fee warning banner.

### 4.3 Company Portal Patches
- **Collection Drawer**: In the pickups section, show an "Organization" chip for pickups whose payer is linked to an organization.

---

## 5. Seed Accounts & Identities
- **Primary Org User**: `organization@wastenet.rw` / `Organization@12345`  
  - Persona: Amina Ingabire, Sustainability Manager  
  - Entity: Umutuzo Grand Hotel (Verified, 120 rooms, Kimironko Sector, Gasabo District, linked to large business payer)
- **Pending Org User**: `neworg@wastenet.rw` / `Organization@12345`  
  - Entity: New enterprise (Pending verification, no smart bins, empty state testing)

---

## 6. Implementation Phases (Section 14)
1. **Types, Rules & Mock Store Extension**: Define `types/organization.ts`, deterministic rules in `lib/organization/rules.ts`, and seed data in `lib/mock/organizationSeed.ts`.
2. **Event Bus & Cross-Portal Patches**: Extend `lib/events/bus.ts` and add reactive handlers in `lib/events/handlers.ts`. Apply light patches to Admin, District, and Company without restyling.
3. **Shared Primitives**: Build `ScoreGauge`, `StreamFlow`, `InsightCard`, `ListingCard`, `PhotoDropzone`, `InquiryThread`, `ObligationList`, `ReportPreview`, and `WasteTypeChip`.
4. **Shell & Layout**: Build `app/organization/layout.tsx` with sidebar, topbar, verification banner, and overdue hold banner.
5. **Shared Registration (`/auth/register`)**: 2-step registration with organization profile and account setup.
6. **Dashboard (`/organization`)**: 6 KPI cards, live 5s smart bin simulation hook, charts, activity log with preview, marketplace card, compliance snapshot.
7. **Analytics (`/organization/analytics`)**: 5 tabs with shared URL filters, heatmap, stream flow, and misclassification reporting.
8. **Sell Waste Wizard (`/organization/sell`)**: 4-step wizard with sticky live preview card and zod validation.
9. **My Listings (`/organization/listings`)**: Listings (cards/table + drawer), Inquiries (2-pane inbox), and Sales ledger.
10. **Compliance (`/organization/compliance`)**: Score gauge, obligations, reports with print view, and automation settings.
11. **Settings (`/organization/settings`)**: Profile, bins, team, marketplace, targets, collection, and preferences.
12. **Localization & Verification**: Kinyarwanda translations (`lib/i18n/`), dark mode contrast verification, and end-to-end cross-portal checks.

