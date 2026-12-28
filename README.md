# STRATA — Architectural Materials

A company-grade storefront for a fictional architectural materials workshop. STRATA sells hand-finished concrete, stone, timber, metal, glass and façade systems to architects and designers — with complimentary sample boxes, an order-request flow that ends in a proforma invoice, a trade program, and an admin "trade desk".

**Live demo (static preview mode):** https://0saiog.github.io/strata-materials/

> The public link is a **frontend-only demo**. Forms validate, price and store requests in the visitor's browser (`localStorage`) and say so on screen. Nothing is sent anywhere and no payment is taken. Connect the backend to make it live — see [Running the full stack](#running-the-full-stack).

---

## Repository layout

```
Personal project/
├─ frontend/                 React 19 + TypeScript + Vite 8 storefront
│  ├─ public/images/         45 WebP photographs (Unsplash + Pexels licences)
│  ├─ scripts/download-assets.mjs   re-downloads the demo photography
│  ├─ scripts/postbuild.mjs  copies index.html → 404.html, writes .nojekyll
│  └─ src/
│     ├─ data/               products.ts (price book), content.ts (editorial copy)
│     ├─ lib/                api.ts (API + preview adapters), validation.ts, format.ts
│     ├─ context/            StoreContext.tsx (cart, sample box, toasts, persistence)
│     ├─ components/         Header, Footer, CartDrawer, SearchOverlay, ProductCard…
│     ├─ pages/              Home, Materials, ProductDetail, Collections, Projects,
│     │                      Trade, Samples, Checkout, OrderConfirmation, Track,
│     │                      Contact, Admin, NotFound
│     └─ styles/             modular CSS (tokens, header, home, catalog, forms,
│                            checkout, footer, admin)
├─ backend/                  Node 24 + Express 5 + SQLite API
│  ├─ src/                   app.ts, server.ts, catalog.ts, db.ts, store.ts,
│  │                         validation.ts, notify.ts, routes/{public,admin}.ts
│  └─ tests/api.test.ts      22 end-to-end API tests (node:test + supertest)
└─ .github/workflows/deploy.yml   builds frontend and publishes to GitHub Pages
```

---

## What works

| Area | Details |
| --- | --- |
| Catalog | 16 materials across 6 categories, category/collection filters, live search, sorting, URL-synced filters (`/materials?category=timber`) |
| Product pages | Gallery, finish picker with swatches, minimum quantities, live line total, add to order, add to sample box, specifications |
| Cart drawer | Order and sample-box tabs, quantity steppers, free-freight progress note, persists across reloads |
| Samples | Up to 6 finishes per box, hand-cut sample request with delivery details |
| Checkout | Order request (not a payment): customer, shipping, delivery method, payment method (proforma / trade credit), project details; freight rules; validation on both client and server |
| Confirmation & tracking | Printable request summary, reference lookup by reference + email |
| Trade program | Benefits, process, and a full trade-account application |
| Contact & FAQ | Message form with topic, FAQ accordion |
| Newsletter | "The Quarry Notes" subscribe form |
| Admin desk | `/admin` — JWT login, overview stats, orders / samples / trade applications / messages / subscribers tabs, status updates, CSV export |
| SEO & UX | Per-page titles, Open Graph tags, reduced-motion support, keyboard-accessible menus/drawers, mobile layouts, SPA fallback via `404.html` |

### Honest limitations

- **No payment is processed.** Checkout is an *order request*: the trade desk confirms stock, freight and lead time and sends a proforma invoice. Wiring Stripe (or similar) would require a business account and keys.
- **Contact details are placeholders.** `trade@strata.supply`, the Cairo warehouse address and opening hours are fictional demo data, as are the brand, prices and project stories.
- **The public GitHub Pages link runs in preview mode** (no backend is hosted there), so requests live only in the visitor's browser.
- **Photography** is stock imagery from Unsplash and Pexels under their licences; the list of source IDs is in `frontend/scripts/download-assets.mjs`.

---

## Running locally

Requirements: **Node.js ≥ 22.13** (24 recommended — the backend uses the built-in `node:sqlite` module) and npm.

### 1. Frontend only (preview mode — same as the live link)

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173/
```

With no `VITE_API_URL`, forms validate and store requests in `localStorage`. `/admin` explains that the admin desk needs the API.

### 2. Full stack (live API)

```bash
# terminal 1 — API on http://localhost:4000
cd backend
npm install
npm run dev

# terminal 2 — storefront pointed at the API
cd frontend
npm install
echo "VITE_API_URL=http://localhost:4000" > .env.local
npm run dev          # http://localhost:5173/
```

Development admin credentials (override with `ADMIN_EMAIL` / `ADMIN_PASSWORD` in `backend/.env`):

- **Email:** `admin@strata.supply`
- **Password:** `strata-admin-dev`

Open http://localhost:5173/admin, sign in, and order requests / samples / applications / messages appear in the desk. See `backend/README.md` for every environment variable, and `frontend/README.md` for the storefront internals.

### Production build

```bash
cd frontend && npm run build        # tsc + vite build + 404.html fallback
cd backend  && npm run build && npm start
```

---

## Deployment

### Frontend — GitHub Pages (already configured)

`.github/workflows/deploy.yml` runs on every push to `main`: installs, builds with `VITE_BASE_PATH=/strata-materials/`, and publishes `frontend/dist`. To deploy from your own fork, enable **Settings → Pages → Source: GitHub Actions** and adjust `VITE_BASE_PATH` if the repository name differs.

Because GitHub Pages has no server rewrite, `scripts/postbuild.mjs` copies `dist/index.html` to `dist/404.html`; GitHub Pages serves it for any unknown path, and React Router renders the right page (including real 404s).

### Backend — any Node 24 host

The API is a single Express process with a SQLite file. It runs as-is on Render, Railway, Fly.io, a VPS or Docker. Set the environment variables from `backend/.env.example` (at minimum `NODE_ENV=production`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` or `ADMIN_PASSWORD_HASH`, `JWT_SECRET`, `CORS_ORIGINS`, `FRONTEND_URL`, and a persistent `DATABASE_PATH`), then rebuild the frontend with `VITE_API_URL=https://your-api-host`.

### Going live checklist

1. Host the backend and set `VITE_API_URL` as a repository variable/secret used by the Pages workflow (add `VITE_API_URL` to the workflow `env`).
2. Replace placeholder contact details (`trade@strata.supply`, addresses, hours) and the fictional brand copy if this becomes a real shop.
3. Set real credentials and a long random `JWT_SECRET`; remove the development admin password.
4. Optional: set `RESEND_API_KEY`, `EMAIL_FROM` and `NOTIFICATION_EMAIL` for email notifications (a verified sending domain is required by Resend).
5. Only if real card payments are wanted: integrate a payment provider into the confirmation step. The checkout currently and deliberately collects no card data.

---

## Testing

```bash
cd backend  && npm test         # 22 API tests (in-memory SQLite)
cd backend  && npm run typecheck
cd frontend && npm run build    # includes TypeScript project build
cd frontend && npm run lint     # oxlint
```

The frontend and backend each keep a price book (`frontend/src/data/products.ts`, `backend/src/catalog.ts`). The server always re-prices orders from its own copy — **keep them in sync** when changing prices, finishes, minimum quantities or freight thresholds.
