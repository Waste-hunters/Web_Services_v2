# Wastrica Buyer Portal Audit & Implementation Plan

**Date:** 2026-11-15  
**Version:** 1.0 (v1 Build)  
**Author:** Lead Frontend Engineer & Product Designer  

---

## 1. Existing Reusable Pieces

### 1.1 Design Tokens & Styles
* **Tailwind CSS 4 Theme:** CSS-first tokens in `globals.css` with font families (`Outfit` and `Plus Jakarta Sans` / `Inter`), color variables (`#0E7A4F`, `#F5F7F6`, `#0F1B16`, `#66736D`, `#E6EAE8`, dark mode `#0B1411`, `#111C17`, etc.).
* **Semantic Waste Colors:** Organic (`#16A34A`), Plastic (`#2563EB`), Paper/Cardboard (`#D97706`), Glass (`#0891B2`), Metal (`#64748B`), E-Waste (`#7C3AED`).
* **Radius & Shadow:** Card radius 12px, control radius 8px, soft borders, and subtle elevation shadows (`0 1px 2px rgba(15,27,22,.05)`).

### 1.2 Shared Primitives (`components/ui`)
* **Core Form & Actions:** `Button`, `IconButton`, `Badge`, `StatusDot`, `Avatar`, `Input`, `Select`, `Switch`, `Checkbox`, `SegmentedControl`, `MultiSelectChips`.
* **Overlays & Dialogs:** `Dialog`, `Drawer`, `ConfirmDialog`, `DropdownMenu`, `Tooltip`, `Popover`.
* **Data Display & Layout:** `DataTable`, `Pagination`, `Tabs`, `Skeleton`, `EmptyState`, `ErrorState`, `ProgressBar`, `Stepper`, `Timeline`.
* **Charts:** `DonutChart`, `AreaChart`, `Sparkline`, `BarList`.
* **Marketplace Domain Components:**
  * `ListingCard` (`components/ui/ListingCard.tsx`): Supports active/paused/sold-out status, cover photos with fallback unspash images, pricing, minimum volume, and inquiry action.
  * `InquiryThread` (`components/ui/InquiryThread.tsx`): Multi-message chat interface with offer rendering, message types, and timeline history.
  * `WasteTypeChip` (`components/ui/WasteTypeChip.tsx`): Renders standard Wastrica waste stream badges.

### 1.3 Shared Shell & Layout
* `PortalSidebar` (`components/layout/PortalSidebar.tsx`): Reusable collapsible 268px sidebar with brand logo, role pill (`BUYER`), navigation list, language switch, support link, and user profile card.
* `AdminPageHeader` (`components/layout/AdminPageHeader.tsx`): Consistent breadcrumbs, page title, subtitle, and action buttons.
* Topbar pattern with global search, notifications popover, theme toggle, and user chip.

### 1.4 State & Services
* **Mock Database & Store:** `lib/mock/store.ts` (`getStore`, `mutateStore`, `subscribeStore`) with localStorage mirroring under `STORAGE_KEY`.
* **Event Bus:** `lib/events/bus.ts` (`emitPortalEvent`, `subscribePortalEvent`) and `lib/events/handlers.ts`.
* **Authentication:** `providers/AuthProvider.tsx` & `lib/api/auth.ts` handling sessions and role redirects.
* **Localization:** `lib/i18n/en.ts`, `lib/i18n/rw.ts`, and `useI18n()`.

---

## 2. Existing `/buyer` Files & Shared Registration State

### 2.1 Existing `/buyer` Routes
* `app/buyer/page.tsx`: Legacy mock dashboard using outdated `Sidebar` and `getMarketplaceSellers(token)`. Must be completely replaced with the v1 Buyer Dashboard conforming to Section 6.1 (6 KPI cards, waste types catalog, monthly volume donut, top sellers ranking, open inquiries tracker, workflow guide).
* `app/buyer/companies/page.tsx`: Legacy mock companies page. Must be replaced with Section 6.2 Browse Sellers (SellerCards grid, listings view, seller profile drawer, filters, Send Inquiry dialog).
* `app/buyer/inquiries/page.tsx`: Legacy mock inquiries page. Must be replaced with Section 6.3 Inquiry Management (2-pane inbox, thread, counter-offer dialog, transactions tab, purchase summary print view).
* `app/buyer/layout.tsx`: **Missing**. Must be created using `PortalSidebar` (`rolePill="BUYER"`), topbar, and pending verification banner.

### 2.2 Shared Registration Page (`app/auth/register/page.tsx`)
* The role toggle currently renders:
  * `Organization (Generator)`: Enabled
  * `Material Buyer`: Disabled with `Coming Soon` badge and `cursor-not-allowed`.
* **Required upgrade:** Enable the `Material Buyer` role option. When selected, display the 2-step Buyer onboarding flow (Company details, then Licences & Account credentials).

---

## 3. Required Cross-Portal Patches (Section 7)

### 3.1 Admin Portal Patches (Section 7.4)
* **Users Management (`app/admin/users/page.tsx`):**
  * Support role `buyer` in user lists and drawers.
  * In `UserDetailsDrawer`, add a Buyer Verification block with `Verify`, `Reject` (with required reason), and a toggle for `Licensed e-waste recycler`.
  * Display a read-only Buyer Summary (open inquiries, confirmed deals, kg purchased, spend, average rating given).
  * Emits `buyer.verified`, `buyer.rejected`, `buyer.licenseVerified`.
* **Admin Alerts:** Register alert `"Buyer awaiting verification"` on `buyer.registered`.
* **User Status Suspensions:** Handle `user.statusChanged` (suspended) for buyers by withdrawing open inquiries and cancelling scheduled transactions.

### 3.2 Organization Portal Patches (Section 7.5)
* **Cross-Portal Event Handling:** Ensure `inquiry.created`, `inquiry.updated`, `inquiry.withdrawn`, `inquiry.buyerReplied`, `inquiry.confirmed`, `sale.cancelled`, and `rating.submitted` propagate cleanly to the Organization store.
* **Type Extensions:** Ensure `Inquiry` includes `confirmedBy?: 'buyer' | 'organization'`, `unreadForBuyer`, `lastActivityAt`, `pickup`, `declineReason`. Ensure `Sale` includes `orgId`, `buyerId`, `transport`, `pickupWindow`, `rating`.
* **Sales Tab (`app/organization/listings/page.tsx` or `sales`):** Add action to edit pickup date (raising `sale.rescheduled`).
* **Listing Pausing / Closing:** Closing/expiring declines open inquiries with `"Listing closed by seller"`; pausing displays an informative thread notice.
* **Marketplace Profile:** Displays average rating and latest 3 reviews.

---

## 4. New Primitives & Components to Add

1. `SellerCard`: Initials avatar, verified badge, type, location, material chips, monthly volume, price range, listing count, rating stars, bookmark toggle, actions.
2. `VerifiedBadge`: Tooltip listing verified credentials (RDB, TIN, Environmental Compliance).
3. `RatingStars`: Read-only score presentation and interactive rating inputs (1–5 stars).
4. `PriceRangeSlider`: Slider for filtering price per kg (RWF 0 to 2,500).
5. `QuantityStepper`: Step-based kg input respecting listing min/max thresholds.
6. `WorkflowGuide`: Horizontal 5-step interactive marketplace guide with completed/current states.
7. `RankedList`: Top sellers ranking list with proportional volume bars.
8. `OfferCard`: High-contrast card showing quantity, price per kg, pickup details, and estimated total in the negotiation thread.
9. `PurchaseSummary`: Print-ready transaction invoice view (`window.print()`).
10. `SendInquiryDialog`: Validated inquiry submission modal with quick starters and e-waste licence compliance gate.
11. `SellerProfileDrawer`: 4-tab slide-out drawer (Overview, Listings, Reviews, Contact).

---

## 5. Execution Roadmap
* **Step 1:** Types (`types/buyer.ts`), Store Extensions & Slices (`lib/mock/buyerSeed.ts`), Shared Selectors (`lib/selectors/index.ts`), Marketplace Rules (`lib/marketplace/rules.ts`), and Auth & Event Handlers.
* **Step 2:** Admin and Organization cross-portal patches (Section 7.4 & 7.5).
* **Step 3:** Shared Registration (`/auth/register`) Buyer enablement.
* **Step 4:** Buyer Layout & Shell (`/buyer/layout.tsx`).
* **Step 5:** Browse Sellers (`/buyer/companies`).
* **Step 6:** Inquiry Management & Transactions (`/buyer/inquiries`).
* **Step 7:** Buyer Dashboard (`/buyer`).
* **Step 8:** I18n dictionary updates (EN & RW), notifications popover, dark mode verification, and polish.

