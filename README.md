# Wastrica web application

Next.js, React and TypeScript portals for waste generators, collectors, districts, buyers, platform administrators and developers. The application uses the FastAPI backend in `Waste-hunters/wastrica-platform-api`.

## Run

```sh
python scripts/security_check.py --history
npm ci --ignore-scripts
cp .env.example .env.local
npm run dev
```

PowerShell: use `Copy-Item .env.example .env.local` for the copy command. `WASTRICA_API_URL` defaults to `http://5.252.53.111:8010`. The VPS must deploy the expanded v0.3 API and migration `0004` before all portals work. Set `APP_ORIGIN` to the exact frontend origin in deployed environments. Upstream credentials and JWTs are never stored in localStorage; a same-origin server proxy uses an HttpOnly session cookie.

## Account journey

1. Register a generator business (hotel, hospital, factory, supermarket, office or other), buyer, or collector. Enter the business registration and contact information, accept terms, then verify the email OTP.
2. Sign in. A generator completes business onboarding and adds locations before adding bins per location. Devices are provisioned against a selected bin; their secret is displayed once.
3. Company administrators invite branch administrators by branch and managers/viewers through the team page. Invitations require the recipient's password and email OTP. Platform administrators invite district and developer administrators; those roles have no public self-registration.
4. Portals read and write real API records. Financial, stock reservation, authorization and workflow rules are enforced by the backend. API errors appear inline and in toasts.

See [integration details and deployment prerequisites](docs/INTEGRATION.md). The emerald sidebar, shared top bar, dialogs, buttons and public site preserve the established design language. The earlier browser database, seeded identities and successful mock transactions have been removed.

## Verify changes

```sh
npm run typecheck
npm run lint
npm run test:contract
npm run build
```

`docs/backend-openapi.json` is the expanded backend contract. Run `python scripts/generate_contract.py` after copying a new exported backend contract into that file. Generated models, form constraints and the proxy's allowed paths come from that contract. Token issuance and IoT authentication are deliberately excluded from the browser proxy.

Browser integration tests use the actual API, dedicated PostgreSQL and Mailpit. See the Docker test instructions in [docs/INTEGRATION.md](docs/INTEGRATION.md). They do not send external email. CI's browser job needs a read-only `BACKEND_READ_TOKEN` for the private backend repository; its absence is reported as an unmet integration-test prerequisite.

SMTP is required on the VPS for signup, invitations and recovery. Manual payments record real payment references; simulated payments move no money and are excluded from real financial balances. A real payment provider, AI training adapter, hardware OTA and regulatory submission API are not configured. The interface reports these states rather than claiming successful external processing.
