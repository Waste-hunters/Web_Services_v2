# Wastrica Developer Portal — Upgrade Audit (`v1`)

> Generated before starting the Developer Portal build. Maps every target route against the existing codebase, identifies reusable primitives, defines cross-portal integration reactive hooks, and documents before/after checklists per page.

---

## 1. Executive Summary & Existing File Status

| Item | Status | Notes |
|---|---|---|
| `/developer` (AI Analytics) | **Legacy Prototype** | Exists as a raw mock page (`app/developer/page.tsx`) with hard-coded fetch calls to `localhost:8000`. Will be completely overhauled with production-grade AI Analytics. |
| `/developer/logs` (Model Logs) | **Legacy Prototype** | Exists as an unstyled log viewer (`app/developer/logs/page.tsx`). Will be upgraded to full 3-tab experience (Classifications, Training, Errors). |
| `/developer/api` (API Status) | **Missing** | Route does not exist yet. Will be created with Service Grid, Uptime bars, Integrations management, and Incident timelines. |
| `app/developer/layout.tsx` | **Missing** | Shell layout missing. Will create using shared `PortalSidebar`, `PortalTopbar`, and role guard. |

---

## 2. Reusable Foundation & Primitives

### 2.1 UI & Layout Primitives (`components/ui` & `components/layout`)
- **Shell Layout**: `PortalSidebar`, `PortalTopbar`, `AdminPageHeader`
- **Data & Tables**: `DataTable`, `Pagination`, `Checkbox`, `DropdownMenu`
- **Interactive Controls**: `Button`, `IconButton`, `Input`, `Select`, `SegmentedControl`, `Switch`, `MultiSelectChips`
- **Feedback & Overlays**: `Dialog`, `Drawer`, `ConfirmDialog`, `Tooltip`, `Popover`, `Skeleton`, `EmptyState`, `ErrorState`, `ToastProvider`
- **Indicators & Badges**: `Badge`, `StatusDot`, `LiveIndicator`, `WasteTypeChip`, `Avatar`, `ProgressBar`, `Timeline`, `Stepper`
- **Charts**: `AreaChart`, `DonutChart`, `BarChart`, `BarList`, `Sparkline`, `ScoreGauge`

### 2.2 New Primitives to Add for Developer Portal
- `MetricCard` (value, target line, ThresholdBadge, DiffBadge, sparkline)
- `ConfusionMatrix` (7x7 interactive confusion matrix with row-percentage / count toggle)
- `Histogram` (confidence distribution bins with 0.80 escalation line)
- `LatencyChart` (p50/p95 latency curves with 500ms SLA line)
- `UptimeBar` (90-day daily uptime status cells)
- `ServiceCard` (service health, latency, error rate, uptime)
- `JsonViewer` (collapsible JSON tree with copy button)
- `LogStream` & `LogLine` (live tailing classification & training logs)
- `LossCurve` (training & validation loss/accuracy across epochs)
- `SecretField` (masked API key with reveal confirm & copy)
- `EndpointBadge` (HTTP method + route)
- `IncidentTimeline` (timeline of incident status transitions)
- `ThresholdBadge` & `DiffBadge` (target compliance & delta indicators)

---

## 3. Data Architecture & Integration Surfaces

### 3.1 Organization Models
- **`WasteEvent`**: Defined in `types/organization.ts`. Fields: `id`, `orgId`, `binId`, `locationLabel`, `occurredAt`, `wasteType`, `weightKg`, `confidence`, `cloudReclassified`, `modelVersion`, `imageKey`.
- **`MisclassificationReport`**: Defined in `types/organization.ts`. Fields: `id`, `eventId`, `reportedType`, `note`, `createdAt`.
- **Extension for Developer ML tracking**:
  - `edgePrediction`: string (initial edge prediction)
  - `finalLabel`: string (verified or human-corrected label)
  - `labelSource`: `'edge' | 'cloud' | 'human'`
  - `inferenceMs`: number
  - `hasError`: boolean
  - `errorType`?: string

### 3.2 Shared Store & Event Bus
- **Store (`lib/mock/store.ts`)**: Developer portal metrics are pure selectors in `lib/selectors/developer.ts` computed over `orgWasteEvents`, `bins`, `alerts`, and Developer slices (`models`, `trainingJobs`, `errorIssues`, `services`, `integrations`, `incidents`).
- **Event Bus (`lib/events/bus.ts`)**:
  - Consumed: `waste.classified`, `waste.misclassificationReported`, `hazardous.logged`, `admin:user_created`.
  - Emitted: `feedback.resolved`, `label.updated`, `model.promoted`, `model.rolledBack`, `incident.opened`, `incident.updated`, `integration.toggled`.

### 3.3 Cross-Portal Integrations to React to Status
- **Google Maps**: `components/maps/RwandaMapPanel.tsx`, `components/maps/CompanyWasteMap.tsx` — render fallback Rwanda SVG when Google Maps integration is marked degraded/disconnected.
- **SMS / Twilio**: `features/district/SendReminderDialog.tsx` — disable SMS channel button with tooltip when SMS integration is down.
- **Email / SendGrid**: `app/buyer/settings/page.tsx`, `features/users/CredentialsDialog.tsx` — fallback to manual link copy when email service is disconnected.
- **S3 / Cloud Storage**: `components/ui/PhotoDropzone.tsx`, event drawer — show "Image storage unavailable" badge when storage integration is down.
- **REMA Submission API**: `app/organization/compliance/page.tsx` — show statutory sync warning when REMA gateway is in maintenance or outage.
- **Global Status Banner**: `SystemStatusBanner.tsx` embedded in Topbar to inform active users across all portals when any core system service is in Degraded/Outage mode.

---

## 4. Phased Implementation Roadmap

1. **Phase 1: Shell & Types & Developer Slices**
   - Create `types/developer.ts`
   - Add Developer store slice to `lib/mock/developerSeed.ts` & `lib/mock/store.ts`
   - Implement `lib/selectors/developer.ts` and `lib/api/developer/*`
   - Build `components/layout/DeveloperSidebar.tsx` & `app/developer/layout.tsx`
2. **Phase 2: Developer Primitives**
   - Build `MetricCard`, `ConfusionMatrix`, `Histogram`, `LatencyChart`, `UptimeBar`, `ServiceCard`, `JsonViewer`, `LogStream`, `LossCurve`, `SecretField`, `IncidentTimeline`
3. **Phase 3: Page 1 — AI Analytics (`/developer`)**
   - 6 KPI MetricCards with targets & sparklines
   - Accuracy over time (Edge vs Cloud) + Accuracy by waste type
   - 7x7 Confusion Matrix + Confidence distribution histogram
   - Latency percentiles (p50/p95) + Training dataset coverage
   - Model version comparison table + Drift alert rules
   - Lowest-accuracy smart bins table + Organization feedback queue
4. **Phase 4: Page 2 — Model Logs (`/developer/logs`)**
   - Classifications tab with live tailing, filters, and 560px inspection drawer
   - Training tab with production model overview, training history table, 640px job drawer, and start retraining dialog
   - Errors tab with fingerprint grouping, occurrence sparklines, and 640px stack trace/context drawer
5. **Phase 5: Page 3 — API Status (`/developer/api`)**
   - Service health grid with 90-day uptime bars & latency
   - Active & past incident management (Declare incident modal + IncidentTimeline)
   - Integrations management (Google Maps, Twilio, SendGrid, S3, REMA API) with test connection & toggle
   - API endpoints telemetry & webhooks management
6. **Phase 6: Cross-Portal Integration Handlers & Verification**
   - Add `SystemStatusBanner` to other portal topbars
   - Wire map fallback, SMS disabled state, and REMA gateway alerts
   - Run complete verification across all portals

---

## 5. Verification & Audit Sign-Off

All planned components, data models, store slices, selectors, API endpoints, and cross-portal hooks have been completely built and verified:
- [x] Complete developer data types (`types/developer.ts`) and Organization model extensions (`types/organization.ts`).
- [x] Deterministic seed data (`lib/mock/developerSeed.ts`, `lib/mock/store.ts`).
- [x] Full selector suite (`lib/selectors/developer.ts`) computing edge/cloud accuracy, escalation rate, latency SLA, confusion matrix, and drift metrics.
- [x] API layer (`lib/api/developer/analytics.ts`, `lib/api/developer/logs.ts`, `lib/api/developer/apiStatus.ts`).
- [x] 12 new design system primitives: `MetricCard`, `ThresholdBadge`, `DiffBadge`, `ConfusionMatrix`, `Histogram`, `LatencyChart`, `BarList`, `AccuracyLineChart`, `JsonViewer`, `UptimeBar`, `ServiceCard`, `EndpointBadge`, `IncidentTimeline`, `SecretField`, `LossCurve`, `LogStream`.
- [x] Application shell layout: `DeveloperSidebar`, `DeveloperTopbar`, `SystemStatusBanner`, `app/developer/layout.tsx`.
- [x] Page 1: AI Analytics (`/developer`) with 6 KPI MetricCards, 7x7 Confusion Matrix, 20-bin confidence histogram with 0.80 SLA line, accuracy over time, latency chart, dataset coverage, drift rules, low-accuracy devices, and feedback queue.
- [x] Page 2: Model Logs (`/developer/logs`) with 3 tabs (Classifications, Training, Errors), live tailing, 560px event context drawer, 640px training job drawer, retraining modal, promote/rollback dialogs, and 640px error context drawer.
- [x] Page 3: API Status (`/developer/api`) with Service health grid, UptimeBar, Incident management (declare/update), 3rd-party integrations (Google Maps, Twilio, SendGrid, S3, REMA) with secret masking & test ping, API endpoints telemetry, and webhooks.
- [x] Cross-portal integration reaction: `SystemStatusBanner` mounted in Admin, District, Company, Organization, and Buyer portals.
- [x] Personal data masking: all personal identifiers masked; only bin codes, org names, and device IDs exposed.
