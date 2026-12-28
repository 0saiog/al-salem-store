# STRATA — API (`backend`)

Node 24 + Express 5 + SQLite backend for the STRATA storefront. It validates and persists order requests, sample boxes, trade applications, contact messages and newsletter subscribers; exposes a JWT-protected admin API ("trade desk") with status updates and CSV exports; and optionally sends email notifications through Resend.

- **Runtime:** Node ≥ 22.13 (Node 24 recommended — uses the built-in `node:sqlite`, no native build step)
- **Storage:** one SQLite file (`DATABASE_PATH`, default `backend/data/strata.db`)
- **Prices:** always re-computed on the server from `src/catalog.ts` (the frontend price book is never trusted)

## Quick start

```bash
cd backend
npm install
cp .env.example .env        # optional for local dev; sensible defaults apply
npm run dev                 # http://localhost:4000  (tsx watch)
```

Development defaults (no `.env` needed):

| Setting | Development default |
| --- | --- |
| Admin email | `admin@strata.supply` |
| Admin password | `strata-admin-dev` (hashed at boot) |
| JWT secret | `strata-local-dev-jwt-secret` |
| Database | `backend/data/strata.db` (git-ignored) |
| CORS origins | `localhost:5173`, `127.0.0.1:5173`, `localhost:4173`, `127.0.0.1:4173`, `https://0saiog.github.io` |

In **production** (`NODE_ENV=production`) the server refuses to boot without `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) and `JWT_SECRET`.

| Script | Purpose |
| --- | --- |
| `npm run dev` | Watch-mode server via `tsx` |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run `dist/server.js` |
| `npm test` | 22 API tests (in-memory SQLite, supertest) |
| `npm run typecheck` | Type-check without emitting |

## Environment variables

See `.env.example` for the full annotated list.

| Variable | Default | Notes |
| --- | --- | --- |
| `NODE_ENV` | `development` | `production` enforces admin credentials + JWT secret and trusts one proxy hop |
| `PORT` / `HOST` | `4000` / `0.0.0.0` | Listen address |
| `TRUST_PROXY` | `0` | Set `1` behind Nginx/Render/Railway (already on in production) |
| `DATABASE_PATH` | `./data/strata.db` | Use a persistent disk path in production |
| `ADMIN_EMAIL` | `admin@strata.supply` | Admin login identity |
| `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` | dev only | Plaintext is hashed at startup (bcrypt, cost 10); prefer a pre-computed hash in production |
| `JWT_SECRET` | dev only | HMAC secret for admin tokens |
| `JWT_EXPIRES_IN_SECONDS` | `43200` (12 h) | Admin session lifetime |
| `CORS_ORIGINS` | local + `https://0saiog.github.io` | Comma-separated origins allowed to call the API |
| `FRONTEND_URL` | `https://0saiog.github.io/strata-materials` | Used for links inside notification emails |
| `FREE_FREIGHT_THRESHOLD_CENTS` | `150000` | $1,500 |
| `STANDARD_FREIGHT_CENTS` | `12000` | $120 below threshold |
| `PRIORITY_FREIGHT_LOW_CENTS` | `24000` | $240 below threshold |
| `PRIORITY_FREIGHT_HIGH_CENTS` | `14000` | $140 at/above threshold |
| `RESEND_API_KEY` | *(empty)* | Enables email notifications when set together with `NOTIFICATION_EMAIL` |
| `EMAIL_FROM` | `STRATA <onboarding@resend.dev>` | Must be a verified sender on Resend |
| `NOTIFICATION_EMAIL` | `ADMIN_EMAIL` | Where new-request notifications are sent |

## Freight & pricing rules

All amounts are integer cents (USD); line totals use product `price × quantity`.

| Delivery method | Subtotal < $1,500 | Subtotal ≥ $1,500 |
| --- | --- | --- |
| `standard` | $120 | $0 (complimentary) |
| `priority` | $240 | $140 |
| `collect` | $0 | $0 |

Quantities must be at least the product's `minQty`; the storefront stepper increments in steps of `minQty` and the API enforces the minimum. Trade-credit orders (`paymentMethod: 'trade_credit'`) require a company name.

## Data model (`src/db.ts`)

- `orders` + `order_items` — reference `STR-YYMMDD-XXXX`, customer, shipping, project, delivery/payment method, totals (subtotal, freight, total), status, timestamps
- `sample_requests` + `sample_items` — reference `SMP-…`, contact, shipping, project notes, status
- `trade_applications` — reference `TRD-…`, contact, practice, role, annual spend, project types, message, status
- `contact_messages` — reference `MSG-…`, name, email, company, topic, message, status
- `newsletter_subscribers` — unique email + created timestamp

WAL mode is enabled and foreign keys are on. References are generated per entity with a random 4-character suffix.

## API reference

Base URL: `http://localhost:4000`. JSON in/out. Validation failures return `422` with `{ "error": string, "code": "validation_error", "details": [{ "path": string, "message": string }] }`. Other errors return `{ "error": string, "code": string }` with an appropriate status (`400`, `401`, `403`, `404`, `409`, `429`, `500`).

Rate limits (disabled when `NODE_ENV=test`): 600 requests / 15 min per IP overall, 40 writes / 10 min, 10 admin login attempts / 15 min.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Service banner |
| `GET` | `/api/health` | `{ ok, service, emailNotifications, time }` |
| `GET` | `/api/catalog` | Categories, products (finishes, prices, min qty), freight rules |
| `POST` | `/api/orders` | Create an order request → `201 { order }` |
| `GET` | `/api/orders/:reference?email=` | Look up an order request (case-insensitive email match) → `{ order }` or `404` |
| `POST` | `/api/samples` | Create a sample-box request (1–6 finishes) → `201 { sampleRequest }` |
| `POST` | `/api/trade-applications` | Submit a trade application → `201 { application }` |
| `POST` | `/api/contact` | Send a contact message → `201 { message }` |
| `POST` | `/api/newsletter` | Subscribe an email → `201 { subscribed, alreadySubscribed: false }` or `200 { …, alreadySubscribed: true }` |

**Order payload**

```jsonc
{
  "customer": { "customerType": "practice", "firstName": "…", "lastName": "…", "email": "…", "phone": "", "company": "…", "vatNumber": "" },
  "shipping": { "addressLine1": "…", "addressLine2": "", "city": "…", "region": "", "postalCode": "…", "country": "…" },
  "project": { "name": "", "stage": "", "notes": "" },
  "deliveryMethod": "standard",          // standard | priority | collect
  "paymentMethod": "invoice",            // invoice | trade_credit
  "items": [{ "productId": "board-formed-concrete", "finishId": "natural-grey", "quantity": 10 }],
  "acceptTerms": true
}
```

The response `order` includes server-computed `subtotal`, `freight`, `total`, enriched `items` (name, finish name, unit price, line total) and `status: "requested"`.

### Admin

All routes below require `Authorization: Bearer <token>` from login. Sessions expire after 12 hours (configurable).

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/admin/login` | `{ email, password }` → `{ token, expiresIn, user }` |
| `GET` | `/api/admin/me` | `{ user }` |
| `GET` | `/api/admin/overview` | `{ stats: { orders: { total, open, value }, samples: { total, open }, tradeApplications: { total, open }, messages: { total, open }, subscribers: { total } }, recentOrders }` |
| `GET` | `/api/admin/orders` | `{ items, total, limit, offset }` — optional `?status=…&limit=…&offset=…` |
| `GET` | `/api/admin/orders/:reference` | `{ order }` |
| `PATCH` | `/api/admin/orders/:reference` | `{ status }` → `{ order }` |
| `GET` | `/api/admin/samples` · `/samples/:reference` | List / fetch sample requests |
| `PATCH` | `/api/admin/samples/:reference` | `{ status }` → `{ sampleRequest }` |
| `GET` | `/api/admin/trade-applications` | List applications |
| `PATCH` | `/api/admin/trade-applications/:reference` | `{ status }` → `{ application }` |
| `GET` | `/api/admin/messages` | List contact messages |
| `PATCH` | `/api/admin/messages/:reference` | `{ status }` → `{ message }` |
| `GET` | `/api/admin/newsletter` | `{ items, total }` |
| `GET` | `/api/admin/export/:entity` | CSV download; entity ∈ `orders`, `samples`, `trade-applications`, `messages`, `subscribers` |

Status values: orders `requested · confirmed · in_production · shipped · completed · cancelled`; samples `requested · processing · dispatched · cancelled`; trade applications `received · reviewing · approved · declined`; messages `new · read · replied · archived`.

## Project structure

```
backend/
├─ src/
│  ├─ server.ts        HTTP listener + graceful shutdown (closes SQLite)
│  ├─ app.ts           Express app factory: helmet, CORS, JSON limit, rate limits, routers
│  ├─ config.ts        env parsing & production checks
│  ├─ catalog.ts       products, finishes, categories, freight rules (mirror of frontend price book)
│  ├─ types.ts         domain + DTO types and status consts
│  ├─ db.ts            node:sqlite connection + schema
│  ├─ store.ts         DataStore: queries, pricing, reference generation
│  ├─ validation.ts    Zod schemas
│  ├─ notify.ts        optional Resend notifications (no-op when unconfigured)
│  ├─ utils.ts         HttpError, async handler, helpers
│  └─ routes/          public.ts, admin.ts
├─ tests/api.test.ts   end-to-end API tests
└─ .env.example
```

## Email notifications

When both `RESEND_API_KEY` and `NOTIFICATION_EMAIL` are set, each new order request, sample request, trade application and contact message triggers a plain-text notification email via Resend. Notification failures are logged and never fail the customer's request. Without those variables the API is fully functional and simply logs that notifications are off.

## Deployment notes

- Build with `npm run build`; start with `NODE_ENV=production node dist/server.js` (or `npm start`).
- Mount a persistent disk and point `DATABASE_PATH` at it (e.g. `/var/data/strata.db`).
- Set `CORS_ORIGINS` to your storefront origin(s) and `FRONTEND_URL` to the storefront URL.
- Back up the SQLite file (`strata.db`, plus `-wal`/`-shm` if present) or export CSV from the admin desk.
- There is no payment processing in this backend by design — orders are requests confirmed by proforma invoice.
