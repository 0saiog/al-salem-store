# Al-Salem Store — Storefront (`frontend`)

React 19 + TypeScript + Vite 8 single-page storefront for Al-Salem Store, an Egyptian building-materials supplier. Plain modular CSS, no UI framework. Deployed to GitHub Pages as a static preview, or connected to the `backend` API for live requests.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Vite dev server on `http://localhost:5173/` (base `/`) |
| `npm run build` | `tsc -b` + `vite build` + `node scripts/postbuild.mjs` (outputs `dist/` with `404.html` SPA fallback and `.nojekyll`) |
| `npm run preview` | Serves `dist/` at `http://localhost:4173/al-salem-store/` |
| `npm run lint` | oxlint |
| `npm run typecheck` | `tsc -b --pretty false` |

## Environment variables

Copy `.env.example` to `.env.local` and adjust:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_URL` | *(empty)* | Origin of the Al-Salem API, e.g. `http://localhost:4000`. **Empty = preview mode**: forms validate, price and persist to `localStorage`, and the UI labels this clearly. Set = requests go to `${VITE_API_URL}/api/...` and `/admin` signs in to the live desk. |
| `VITE_BASE_PATH` | `/al-salem-store/` for builds and preview, `/` for dev | Sub-path the site is served from. Change it for a custom domain or a differently named repository. |

## Architecture

```
src/
├─ main.tsx                 fonts + styles + <App/>
├─ App.tsx                  BrowserRouter (basename = import.meta.env.BASE_URL) and routes
├─ data/
│  ├─ products.ts           16 products (3 options each), 6 families, EGP prices, freight helpers, MAX_SAMPLES
│  └─ content.ts            Egyptian projects, process steps, contractor benefits/steps, FAQs, stats
├─ lib/
│  ├─ api.ts                DTOs + every request helper; switches between fetch() and localStorage
│  ├─ validation.ts         shared form validators and state shapes
│  ├─ format.ts             EGP money(), asset() URL helper, status labels, minOrderLabel(), cx()
│  └─ hooks.ts              usePageTitle, useLockBodyScroll, useEscape
├─ context/StoreContext.tsx cart, sample box, drawer/search/menu state, toasts, persistence
├─ components/              Header, Footer, CartDrawer, SearchOverlay, ProductCard,
│                           QuantityStepper, FormControls, Reveal, Layout
├─ pages/                   Home, Materials, ProductDetail, Collections, Projects, Trade,
│                           Samples, Checkout, OrderConfirmation, Track, Contact, Admin, NotFound
└─ styles.css → styles/     base (tokens, type, buttons, layout), header, home, catalog,
                            forms, checkout, footer, admin
```

### Preview mode vs live mode

`lib/api.ts` exposes one function per operation (`submitOrder`, `lookupOrder`, `submitSampleRequest`, `submitTradeApplication`, `submitContactMessage`, `subscribeNewsletter`, admin helpers). When `apiEnabled` is false the public helpers generate a reference, store the record under `alsalem:*` `localStorage` keys and return a DTO shaped exactly like the API response, so pages need no branching. The admin helpers (login, dashboard, status updates, CSV export) require the API; `/admin` shows setup instructions in preview mode.

References look like `ALS-261229-AB12` (orders), `SMP-…` (samples), `TRD-…` (contractor applications) and `MSG-…` (messages).

### Pricing & delivery

Prices live in `src/data/products.ts` in **whole Egyptian pounds** (`price`, `minQty`, `unit`, `finishes[]`), displayed with `Intl.NumberFormat('en-EG', { style: 'currency', currency: 'EGP' })`. Delivery (mirrored on the server in piasters):

- Standard: **EGP 900**, complimentary at subtotal ≥ **EGP 30,000**
- Priority scheduled: **EGP 1,600** below EGP 30,000, **EGP 1,100** at or above
- Collect from the Shaq El-Thoaban yard: EGP 0

The backend re-prices every order from `backend/src/catalog.ts`; if you edit the catalogue, update both files.

### Design system

- Colours: bone `#F2EFE9`, ink `#131311`, oxide `#C6522D`, muted `#77736B`; tokens in `styles/base.css`
- Type: Instrument Serif (display, with oxide italic accents), Manrope Variable (UI), IBM Plex Mono (eyebrows, labels) — self-hosted via `@fontsource` in `main.tsx`
- Layout: `.container` (max 1360px), `.section`, `.section-head`, `.page-hero`, `.cta-band`, `.panel`; components compose these with page-level classes in `styles/*.css`
- Motion: `Reveal` adds `.is-visible` on intersection; everything respects `prefers-reduced-motion`

## Routing

| Path | Page |
| --- | --- |
| `/` | Home (hero, stats, manifesto, families, core lines, process, project feature, contractor banner) |
| `/materials`, `/materials?category=…` | Catalogue with family filters, search, sort |
| `/materials/:slug` | Product detail (e.g. `/materials/portland-cement`, `/materials/deformed-rebar`) |
| `/collections` | The six material families with key tones and product lists (nav label "Families") |
| `/projects` | Egyptian project references |
| `/trade` | Contractor accounts + application form (`#apply`) |
| `/samples` | Sample box builder |
| `/checkout` → `/checkout/confirmation` | Order request → printable confirmation (state passed via router; last order cached for reference) |
| `/track` | Look up an order request by reference + email (`?ref=…` pre-fills) |
| `/contact` | Contact form + FAQ (`#faq`) |
| `/admin` | Trade desk (live API only) |
| `*` | 404 page |

On GitHub Pages, `dist/404.html` is a copy of `index.html`; unknown paths load the app and React Router renders the correct route (or the 404 page).

## Assets

- `public/images/*.webp` — 44 photographs downloaded by `node scripts/download-assets.mjs` from Pexels (Pexels licence). Running the script overwrites the images; check the licence before commercial reuse.
- `public/favicon.svg` — Al-Salem mark (stacked bars with an oxide middle line).
- Fonts are bundled by Vite from `@fontsource` packages.

## Known preview-mode notes

- Orders, samples, applications, messages and newsletter subscriptions made on the static site exist only in the visitor's browser and are never transmitted.
- `/checkout/confirmation` uses router state; a hard refresh falls back to the cached last order or an empty state with a link to tracking.
- Contact details (`trade@alsalem.store`, Shaq El-Thoaban yard, opening hours), prices and projects are demo placeholders pending real business details.
