# Wastenet web application

Next.js, React and TypeScript portals for waste generators, collectors, buyers, platform administrators and developers. The application uses the FastAPI backend in `Waste-hunters/wastrica-platform-api`.

## Run

```sh
python scripts/security_check.py --history
npm ci --ignore-scripts
cp .env.example .env.local
npm run dev
```

PowerShell: use `Copy-Item .env.example .env.local` for the copy command. `WASTENET_API_URL` defaults to `http://5.252.53.111:8010`. The VPS must deploy the expanded v0.3 API and migration `0004` before all portals work. Set `APP_ORIGIN` to the exact frontend origin in deployed environments. Upstream credentials and JWTs are never stored in localStorage; a same-origin server proxy uses an HttpOnly session cookie.

## Account journey

1. Register a generator business (hotel, hospital, factory, supermarket, office or other), buyer, or collector. Enter the business registration and contact information, accept terms, then verify the email OTP.
2. Sign in. A generator completes business onboarding and adds locations before adding bins per location. Devices are provisioned against a selected bin; their secret is displayed once.
3. Company administrators invite branch administrators by branch and managers/viewers through the team page. Invitations require the recipient's password and email OTP. Platform administrators invite developer administrators; that role has no public self-registration.
4. Collectors add their customers (households and businesses) with a monthly fee, invite households to the Wastenet app (an emailed sign-in code), confirm payments customers send and record money they receive. Businesses on Wastenet see and pay their collection bills under **Collection bills**.
5. Portals read and write real API records. Financial, stock reservation, authorization and workflow rules are enforced by the backend. API errors appear inline and in toasts.

See [integration details and deployment prerequisites](docs/INTEGRATION.md). The emerald sidebar, shared top bar, dialogs, buttons and public site preserve the established design language. The earlier browser database, seeded identities and successful mock transactions have been removed.

## Deploy on Vercel

1. In Vercel, **Add New → Project** and import `Waste-hunters/Web_Services_v2`. The Next.js preset needs no build settings; production deploys follow `main`.
2. Environment variables (Production and Preview):
   - `WASTENET_API_URL`: the backend's base URL, e.g. `https://api.example.com`, with no path (the older name `WASTRICA_API_URL` still works). Use HTTPS: the server proxy sends sign-in passwords to it. If unset it falls back to `http://5.252.53.111:8010`.
   - `APP_ORIGIN`: optional. Leave it unset on Vercel so each deployment (production and previews) checks requests against its own address, or set it to the production address for Production only.
3. The backend must allow nothing extra for CORS: browsers only talk to the Vercel site, whose server calls the API.

Without a reachable backend the public pages work, and sign-in and the portals show a connection error.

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
