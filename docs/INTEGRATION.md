# Frontend/API integration

Integration branch: `integration/vps-backend`. Backend branch: `integration/frontend-platform-modules`. Keep both changes under review before merging shared default branches.

## Connection and authentication

The browser calls `/api/session` for sign-in and `/api/backend/v1/...` for application operations. Next.js calls `WASTRICA_API_URL` server-side (default VPS `http://5.252.53.111:8010`). No browser CORS workaround or public token storage is needed. Mutations verify the frontend Origin; the proxy permits only generated API operations, strips browser-supplied authorization, and forwards the HttpOnly session token. JSON bodies are capped at 64 KB, file transfers at 8 MB plus multipart overhead. Responses and sessions are not cached.

Human tokens currently expire after 15 minutes. An expired session returns the user to sign-in. Changing a password or disabling a member invalidates existing tokens. Remembering a browser session does not extend its API expiry. Frontend role mapping is for navigation; the API remains the authorization boundary.

## Portal coverage

| Portal | Workflows |
| --- | --- |
| Organization / generator | Monthly collection bills and payments to the collector, company signup and OTP, profile/onboarding, locations, bins per location, device provisioning/revocation, measured waste, classification reviews/feedback, alerts, analytics, compliance requirements, reports, listings/inquiries/orders, payments, staff and branch invitations, private uploads |
| Company / collector | Customers (households and businesses) with monthly fees, holds and app invitations; monthly bills, confirming or rejecting customer payments, recording received or test payments; driver roster/vehicles/shifts, collection routes/stops, geometric stop optimization, scheduling, assignments, status transitions, actual completed weights, collection reports |
| Buyer | Verified sellers and bookmarks, active materials, inquiries/messages/counteroffers, orders, payment submissions, completed order ratings, reports |
| Platform administrator | Business verification/material authorizations, account availability, developer invitations, collectors' service areas, global bin monitoring, alerts, contact inbox and audit records |
| Developer | Real request metrics, service/worker status, integrations and connection tests, incident tracking, classification labels/feedback, model registry and blocked training requests |

The public contact form persists its submission for the administrator inbox. Inviting a driver or a household creates their app account and emails a 6-digit sign-in code (3 days); there is no password. Route optimization uses straight-line proximity, without road routing or traffic predictions. Regulatory submissions are recorded with a manual reference after submission outside Wastrica. Model registry designation records metadata and does not deploy a model to hardware.

## Form and error contracts

`scripts/generate_contract.py` produces `lib/backend/generated.ts` from the API export. Schema forms render nested objects, repeatable arrays, enums, dates, booleans, numbers and relationship choices. They submit only known schema properties; UUID choices are obtained from the authenticated catalog. The API rejects unknown fields, validates model relationships and checks tenant/branch permissions again. Stale updates use `expected_version` and return 409; refresh before retrying. Payments keep one request UUID for retries of the same dialog submission, preventing duplicate records. Provider mode returns unavailable until an actual adapter exists.

Select a branch on the bins page before creating a bin. Branch administrator invitations similarly require a selected branch. A device's provisioning key is shown only in the immediate success dialog: copy it to the device's secure configuration, rather than browser storage.

## Docker browser tests

Clone this frontend and `wastrica-platform-api` into sibling folders. `compose.integration.yaml` builds both projects and runs tests on a private Docker network. It publishes no host ports and uses a temporary, dedicated database and local Mailpit inbox. Do not combine this configuration with a VPS Compose project.

```sh
docker compose -f compose.integration.yaml build api frontend e2e
docker compose -f compose.integration.yaml up -d --wait frontend
docker compose -f compose.integration.yaml run --rm --no-deps e2e
docker compose -f compose.integration.yaml logs --tail 100 api frontend
docker compose -f compose.integration.yaml down
```

The browser tests require `WASTRICA_E2E=true` (the test container sets it). Running `npm run test:e2e` without an isolated API/test inbox intentionally skips live tests. The contract suite always runs.

## Before live VPS verification

1. Configure the backend repository's `VPS_HOST`, `VPS_USER`, `VPS_SSH_PRIVATE_KEY` and `VPS_SSH_KNOWN_HOSTS` secrets, `VPS_DEPLOY_PATH=/home/crane/wastrica-platform-api`, and `DEPLOY_ENABLED=true`. Follow the backend's `deploy/README.md`; never paste private keys into chat or source files.
2. Merge the reviewed backend change into `main`, check deployment/migration success and `/health/ready`, then verify `/openapi.json` reports v0.3.0.
3. Add SMTP host, port, sending email and app password to the VPS's existing private environment file. Keep the frontend origin and invitation acceptance URL correct. Recreate API/worker as documented. **SMTP is currently not configured on the VPS; live OTP tests are pending this step.**
4. Set `PAYMENT_SIMULATION_ENABLED=true` in that private environment while using the approved sandbox. Simulations are labelled, cannot transfer money, and do not count towards real balances. Use manual mode only for a real received payment.
5. Set the frontend's `WASTRICA_API_URL` and `APP_ORIGIN`, rebuild/restart it, and run the full hotel/branch and portal journeys against the deployed API with an authorized test email. VPS deployment and live SMTP verification are separate from a successful local build.

The VPS stays under `/home/crane/wastrica-platform-api`; no reorganization of other applications is required.
