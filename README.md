# Al-Salem Store — Egyptian Building Materials

A company-grade storefront and order-request platform for **Al-Salem Store**, an Egyptian building-materials and structural-systems supplier. The catalogue covers sixteen core lines across six families — cement and binders, steel and reinforcement, aggregates and earthworks, masonry and blocks, insulation and waterproofing, and finishes and façade systems — priced in EGP and delivered across Egypt.

**Live demo (static preview mode):** https://0saiog.github.io/al-salem-store/

> The public link is a **frontend-only demo**. Forms validate, price and store requests in the visitor's browser (`localStorage`) and say so on screen. Nothing is sent anywhere and no payment is taken. Connect the backend to make it live — see [Running the full stack](#running-the-full-stack).

---

## Repository layout

```
Personal project/
├─ frontend/                 React 19 + TypeScript + Vite 8 storefront
│  ├─ public/images/         44 WebP photographs (Pexels licence)
│  ├─ scripts/download-assets.mjs   re-downloads the demo photography
│  ├─ scripts/postbuild.mjs  copies index.html → 404.html, writes .nojekyll
│  └─ src/
│     ├─ data/               products.ts (price book in EGP), content.ts (editorial copy)
│     ├─ lib/                api.ts (API + preview adapters), validation.ts, format.ts
│     ├─ context/            StoreContext.tsx (cart, sample box, toasts, persistence)
│     ├─ components/         Header, Footer, CartDrawer, SearchOverlay, ProductCard…
│     ├─ pages/              Home, Materials, ProductDetail, Collections (Families), Projects,
│     │                      Trade, Samples, Checkout, OrderConfirmation, Track, Contact,
│     │                      Admin, NotFound
│     └─ styles/             modular CSS (base, header, home, catalog, forms, checkout,
│                            footer, admin)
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
| Catalogue | 16 materials across 6 families, 3 grades/sizes each, family filters, live search, sorting, URL-synced filters (`/materials?category=steel`) |
| Product pages | Product image, option (grade/size) picker, minimum-order quantities, live line total in EGP, add to order, request sample, specifications, applications and care |
| Cart drawer | Order and sample-box tabs, quantity steppers, free-delivery progress note, persists across reloads |
| Samples | Up to six samples per box, complimentary sample request with delivery details |
| Checkout | Order request (not a payment): customer, delivery address, delivery method (standard / priority scheduled / collect from Shaq El-Thoaban yard), payment method (proforma invoice or contractor credit Net 30), project details; EGP delivery rules; validation on client and server |
| Confirmation & tracking | Printable request summary, reference lookup by reference + email |
| Contractor accounts | Benefits, process and a contractor-account application form (`/trade`) |
| Contact & FAQ | Message form with topic, FAQ accordion covering EGP pricing, VAT and delivery |
| Newsletter | "The Site Bulletin" subscribe form |
| Admin desk ("Trade desk") | `/admin` — JWT login, overview stats, orders / sample requests / contractor applications / messages / subscribers tabs, status updates, CSV export |
| SEO & UX | Per-page titles, Open Graph tags, reduced-motion support, keyboard-accessible menus/drawers, mobile layouts, SPA fallback via `404.html` |

### Honest limitations

- **No payment is processed.** Checkout is an *order request*: the trade desk confirms stock, delivery and lead time and sends a proforma invoice. Card payment or payment links would need a payment provider account and keys.
- **Contact details, prices and project stories are demo placeholders.** `trade@alsalem.store`, the Shaq El-Thoaban yard address and the Sunday–Thursday hours are placeholder details; the EGP list prices and project case studies are illustrative and should be replaced with real data before trading. Product photography is stock imagery from Pexels under the Pexels licence.
- **The public GitHub Pages link runs in preview mode** (no backend is hosted there), so requests live only in the visitor's browser.
- **The development admin login** (`admin@alsalem.store` / `alsalem-admin-dev`) exists for local development only. Production requires real `ADMIN_PASSWORD` (or `ADMIN_PASSWORD_HASH`) and `JWT_SECRET`.
- **Email notifications** are optional and only send once `RESEND_API_KEY` and `NOTIFICATION_EMAIL` are configured.

---

## Running the frontend

```bash
cd frontend
npm install
npm run dev          # http://localhost:5173/
```

Without `VITE_API_URL`, the app runs in **preview mode** and stores requests in `localStorage` only. To build the static site:

```bash
npm run build        # tsc -b + vite build + postbuild (404.html, .nojekyll)
npm run preview      # http://localhost:4173/al-salem-store/
```

See [frontend/README.md](frontend/README.md) for environment variables, routing and design notes.

## Running the full stack

Terminal 1 — API:

```bash
cd backend
npm install
npm run dev          # http://localhost:4000
```

Terminal 2 — storefront pointed at the API:

```bash
cd frontend
$env:VITE_API_URL = 'http://localhost:4000'     # PowerShell; use VITE_API_URL=... on macOS/Linux
npm run dev
```

Then open `/admin` and sign in with the development credentials:

- **Email:** `admin@alsalem.store`
- **Password:** `alsalem-admin-dev`

The API re-prices every order from `backend/src/catalog.ts` (prices stored in piasters; 1 EGP = 100 piasters). Keep it in sync with `frontend/src/data/products.ts` when the catalogue changes. See [backend/README.md](backend/README.md) for the API reference, delivery rules and deployment notes.

## Tests

```bash
cd backend && npm test        # 22 API tests, in-memory SQLite
cd frontend && npm run lint && npm run build
```

## Deployment (GitHub Pages)

`.github/workflows/deploy.yml` builds `frontend` with `VITE_BASE_PATH=/al-salem-store/` and publishes `frontend/dist` to GitHub Pages on every push to `main`. The public site is the static preview build; to run live, deploy the backend on a Node 24 host with a persistent disk, then build the frontend with `VITE_API_URL` set to the backend origin and `CORS_ORIGINS` / `FRONTEND_URL` set to the storefront URL.

---

## Credits & licences

- Photography: stock images from Pexels under the Pexels licence (source list in `frontend/scripts/download-assets.mjs`).
- Fonts: Instrument Serif, Manrope and IBM Plex Mono via Fontsource (SIL Open Font License).
- Design & code: custom build for Al-Salem Store.
