# Al-Salem Store — API (`backend`)

Node 24 + Express 5 + SQLite backend for the Al-Salem Store storefront. It validates and persists order requests, sample requests, contractor-account applications, contact messages and newsletter subscribers; exposes a JWT-protected admin API ("trade desk") with status updates and CSV exports; and optionally sends email notifications through Resend.

- **Runtime:** Node ≥ 22.13 (Node 24 recommended — uses the built-in `node:sqlite`, no native build step)
- **Storage:** one SQLite file (`DATABASE_PATH`, default `backend/data/alsalem.db`)
- **Prices:** always re-computed on the server from `src/catalog.ts` in piasters (1 EGP = 100 piasters); the frontend price book is never trusted
- **Currency:** EGP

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
| Admin email | `admin@alsalem.store` |
| Admin password | `alsalem-admin-dev` (hashed at boot) |
| JWT secret | `alsalem-local-dev-jwt-secret` |
| Database | `backend/data/alsalem.db` (git-ignored) |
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
| `DATABASE_PATH` | `./data/alsalem.db` | Use a persistent disk path in production |
| `ADMIN_EMAIL` | `admin@alsalem.store` | Admin login identity |
| `ADMIN_PASSWORD` / `ADMIN_PASSWORD_HASH` | dev only | Plaintext is hashed at startup (bcrypt, cost 10); prefer a pre-computed hash in production |
| `JWT_SECRET` | dev only | HMAC secret for admin tokens |
| `JWT_EXPIRES_IN_SECONDS` | `43200` (12 h) | Admin session lifetime |
| `CORS_ORIGINS` | local + `https://0saiog.github.io` | Comma-separated origins allowed to call the API |
| `FRONTEND_URL` | `https://0saiog.github.io/al-salem-store` | Used for links inside notification emails |
| `FREE_FREIGHT_THRESHOLD_CENTS` | `3000000` | EGP 30,000 |
| `STANDARD_FREIGHT_CENTS` | `90000` | EGP 900 below threshold |
| `PRIORITY_FREIGHT_LOW_CENTS` | `160000` | EGP 1,600 below threshold |
| `PRIORITY_FREIGHT_HIGH_CENTS` | `110000` | EGP 1,100 at/above threshold |
| `RESEND_API_KEY` | *(empty)* | Enables email notifications when set together with `NOTIFICATION_EMAIL` |
| `EMAIL_FROM` | `Al-Salem Store <onboarding@resend.dev>` | Must be a verified sender on Resend |
| `NOTIFICATION_EMAIL` | `ADMIN_EMAIL` | Where new-request notifications are sent |

## Delivery & pricing rules

All amounts are integer piasters (EGP × 100); line totals use product `priceCents × quantity`. Order, sample and quote figures in API responses are returned in EGP.

| Delivery method | Subtotal < EGP 30,000 | Subtotal ≥ EGP 30,000 |
| --- | --- | --- |
| `standard` | EGP 900 | EGP 0 (complimentary) |
| `priority` (priority scheduled delivery) | EGP 1,600 | EGP 1,100 |
| `collect` (Shaq El-Thoaban yard) | EGP 0 | EGP 0 |

Quantities must be at least the product's `minQty`; the storefront stepper increments in steps of `minQty` and the API enforces the minimum. Contractor-credit orders (`paymentMethod: 'trade_credit'`) require a company name. Postal code is optional (max 24 characters) to suit Egyptian addresses.

## Data model (`src/db.ts`)

- `orders` + `order_items` — reference `ALS-YYMMDD-XXXX`, customer, delivery address, project, delivery/payment method, totals (subtotal, freight, total), currency `EGP`, status, timestamps
- `sample_requests` + `sample_items` — reference `SMP-…`, contact, address, project notes, status (1–6 samples)
- `trade_applications` — reference `TRD-…`, contact, company (`practice_name` column), role, annual material spend, project types, message, status
- `contact_messages` — reference `MSG-…`, name, email, company, topic, message, status
- `newsletter_subscribers` — unique email + created timestamp

WAL mode is enabled and foreign keys are on. References are generated per entity with a random 4-character suffix. Internal identifiers (`finishId`, `finishName`, `practiceName`, `customerType: 'practice'`) keep their original API names; the storefront labels them as options, company and contractor/company.

## API reference

Base URL: `http://localhost:4000`. JSON in/out. Validation failures return `400` with `{ "error": string, "code": "validation_error", "details": [{ "path": string, "message": string }] }`. Other errors return `{ "error": string, "code": string }` with an appropriate status (`400`, `401`, `403`, `404`, `409`, `429`, `500`).

Rate limits (disabled when `NODE_ENV=test`): 600 requests / 15 min per IP overall, 40 writes / 10 min, 10 admin login attempts / 15 min.

### Public

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/` | Service banner |
| `GET` | `/api/health` | `{ ok, service, emailNotifications, time }` |
| `GET` | `/api/catalog` | Currency (`EGP`), free-delivery threshold, products (options, prices, min qty) |
| `POST` | `/api/orders` | Create an order request → `201 { order }` |
| `GET` | `/api/orders/:reference?email=` | Look up an order request (case-insensitive email match) → `{ order }` or `404` |
| `POST` | `/api/samples` | Create a sample request (1–6 options) → `201 { sampleRequest }` |
| `POST` | `/api/trade-applications` | Submit a contractor-account application → `201 { application }` |
| `POST` | `/api/contact` | Send a contact message → `201 { message }` |
| `POST` | `/api/newsletter` | Subscribe an email → `201 { subscribed, alreadySubscribed: false }` or `200 { …, alreadySubscribed: true }` |

**Order payload**

```jsonc
{
  "customer": { "customerType": "practice", "firstName": "…", "lastName": "…", "email": "…", "phone": "", "company": "…", "vatNumber": "" },
  "shipping": { "addressLine1": "…", "addressLine2": "", "city": "…", "region": "", "postalCode": "", "country": "Egypt" },
  "project": { "name": "", "stage": "", "notes": "" },
  "deliveryMethod": "standard",          // standard | priority | collect
  "paymentMethod": "invoice",            // invoice | trade_credit
  "items": [{ "productId": "cem-01", "finishId": "cem-ii-a-l", "quantity": 40 }],
  "acceptTerms": true
}
```

The response `order` includes server-computed `subtotal`, `freight`, `total`, `currency: "EGP"`, enriched `items` (name, option name, unit price, line total) and `status: "requested"`.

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
| `GET` | `/api/admin/trade-applications` | List contractor applications |
| `PATCH` | `/api/admin/trade-applications/:reference` | `{ status }` → `{ application }` |
| `GET` | `/api/admin/messages` | List contact messages |
| `PATCH` | `/api/admin/messages/:reference` | `{ status }` → `{ message }` |
| `GET` | `/api/admin/newsletter` | `{ items, total }` |
| `GET` | `/api/admin/export/:entity` | CSV download named `alsalem-*-YYYY-MM-DD.csv`; entity ∈ `orders`, `samples`, `trade-applications`, `messages`, `subscribers` |

Status values: orders `requested · confirmed · in_production · shipped · completed · cancelled`; samples `requested · processing · dispatched · cancelled`; contractor applications `received · reviewing · approved · declined`; messages `new · read · replied · archived`.

## Project structure

```
backend/
├─ src/
│  ├─ server.ts        HTTP listener + graceful shutdown (closes SQLite)
│  ├─ app.ts           Express app factory: helmet, CORS, JSON limit, rate limits, routers
│  ├─ config.ts        env parsing & production checks
│  ├─ catalog.ts       16 products in piasters (mirror of frontend price book)
│  ├─ types.ts         domain + DTO types and status consts
│  ├─ db.ts            node:sqlite connection + schema
│  ├─ store.ts         DataStore: queries, reference generation
│  ├─ validation.ts    Zod schemas
│  ├─ notify.ts        optional Resend notifications in EGP (no-op when unconfigured)
│  ├─ utils.ts         HttpError, async handler, helpers
│  └─ routes/          public.ts (pricing + delivery), admin.ts
├─ tests/api.test.ts   end-to-end API tests
└─ .env.example
```

## Email notifications

When both `RESEND_API_KEY` and `NOTIFICATION_EMAIL` are set, each new order request, sample request, contractor application and contact message triggers an HTML notification email via Resend. Notification failures are logged and never fail the customer's request. Without those variables the API is fully functional and simply logs that notifications are off.

## Deployment notes

- Build with `npm run build`; start with `NODE_ENV=production node dist/server.js` (or `npm start`).
- Mount a persistent disk and point `DATABASE_PATH` at it (e.g. `/var/data/alsalem.db`).
- Set `CORS_ORIGINS` to your storefront origin(s) and `FRONTEND_URL` to the storefront URL.
- Back up the SQLite file (`alsalem.db`, plus `-wal`/`-shm` if present) or export CSV from the admin desk.
- There is no payment processing in this backend by design — orders are requests confirmed by proforma invoice.
