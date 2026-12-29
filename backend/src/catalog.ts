export interface CatalogFinish {
  id: string
  name: string
}

export interface CatalogProduct {
  id: string
  slug: string
  name: string
  category: string
  categorySlug: string
  unit: string
  priceCents: number
  minQty: number
  finishes: CatalogFinish[]
}

/**
 * Server-side price book. The browser never supplies prices: every order line
 * is priced from this catalog before totals are calculated.
 * Keep ids, finishes and prices in sync with frontend/src/data/products.ts.
 * All amounts are stored in piasters (1 EGP = 100 piasters); currency is EGP.
 */
export const CATALOG: CatalogProduct[] = [
  {
    id: 'cem-01',
    slug: 'portland-cement',
    name: 'Portland Cement',
    category: 'Cement & Binders',
    categorySlug: 'cement',
    unit: '50 kg bag',
    priceCents: 25500,
    minQty: 40,
    finishes: [
      { id: 'cem-ii-a-l', name: 'CEM II/A-L 42.5N' },
      { id: 'cem-i-42-5', name: 'CEM I 42.5N' },
      { id: 'cem-src-42-5', name: 'SRC 42.5N' },
    ],
  },
  {
    id: 'rmc-02',
    slug: 'ready-mix-concrete',
    name: 'Ready-Mix Concrete',
    category: 'Cement & Binders',
    categorySlug: 'cement',
    unit: 'm³',
    priceCents: 205000,
    minQty: 10,
    finishes: [
      { id: 'c25-30', name: 'C25/30 — Standard' },
      { id: 'c30-37', name: 'C30/37 — Structural' },
      { id: 'c35-40', name: 'C35/40 — Heavy-duty' },
    ],
  },
  {
    id: 'rmr-03',
    slug: 'repair-mortar',
    name: 'Repair Mortar',
    category: 'Cement & Binders',
    categorySlug: 'cement',
    unit: '25 kg bag',
    priceCents: 37500,
    minQty: 20,
    finishes: [
      { id: 'general-repair', name: 'General Repair' },
      { id: 'rapid-set', name: 'Rapid Set' },
      { id: 'fibre-reinforced', name: 'Fibre-Reinforced' },
    ],
  },
  {
    id: 'reb-04',
    slug: 'deformed-rebar',
    name: 'Deformed Rebar',
    category: 'Steel & Reinforcement',
    categorySlug: 'steel',
    unit: 'tonne',
    priceCents: 3_550_000,
    minQty: 2,
    finishes: [
      { id: 'rebar-10', name: '10 mm — B400B' },
      { id: 'rebar-12', name: '12 mm — B400B' },
      { id: 'rebar-16', name: '16 mm — B400B' },
    ],
  },
  {
    id: 'msh-05',
    slug: 'reinforcement-mesh',
    name: 'Reinforcement Mesh',
    category: 'Steel & Reinforcement',
    categorySlug: 'steel',
    unit: 'sheet',
    priceCents: 118000,
    minQty: 20,
    finishes: [
      { id: 'mesh-a142', name: 'A142 — 6 mm @ 200' },
      { id: 'mesh-a193', name: 'A193 — 7 mm @ 200' },
      { id: 'mesh-a252', name: 'A252 — 8 mm @ 200' },
    ],
  },
  {
    id: 'sec-06',
    slug: 'steel-sections',
    name: 'Steel Sections',
    category: 'Steel & Reinforcement',
    categorySlug: 'steel',
    unit: 'tonne',
    priceCents: 4_050_000,
    minQty: 1,
    finishes: [
      { id: 'hea-200', name: 'HEA 200 — Wide Flange' },
      { id: 'ipn-240', name: 'IPN 240 — I-Beam' },
      { id: 'box-100', name: 'SHS 100 × 100 × 6' },
    ],
  },
  {
    id: 'agg-07',
    slug: 'limestone-aggregate',
    name: 'Limestone Aggregate',
    category: 'Aggregates & Earthworks',
    categorySlug: 'aggregates',
    unit: 'tonne',
    priceCents: 30000,
    minQty: 20,
    finishes: [
      { id: 'agg-10', name: 'Crushed 10 mm' },
      { id: 'agg-20', name: 'Crushed 20 mm' },
      { id: 'agg-40', name: 'Crushed 40 mm' },
    ],
  },
  {
    id: 'snd-08',
    slug: 'washed-sand',
    name: 'Washed Sand',
    category: 'Aggregates & Earthworks',
    categorySlug: 'aggregates',
    unit: 'tonne',
    priceCents: 36500,
    minQty: 15,
    finishes: [
      { id: 'sand-plaster', name: 'Plaster Sand — Fine' },
      { id: 'sand-concrete', name: 'Concrete Sand — Medium' },
      { id: 'sand-masonry', name: 'Masonry Sand — Coarse' },
    ],
  },
  {
    id: 'bsc-09',
    slug: 'base-course',
    name: 'Base Course',
    category: 'Aggregates & Earthworks',
    categorySlug: 'aggregates',
    unit: 'tonne',
    priceCents: 19000,
    minQty: 30,
    finishes: [
      { id: 'base-crushed', name: 'Crushed Limestone 0/31.5' },
      { id: 'base-recycled', name: 'Recycled Concrete 0/40' },
      { id: 'base-sand-gravel', name: 'Sand–Gravel Sub-base' },
    ],
  },
  {
    id: 'brk-10',
    slug: 'red-clay-brick',
    name: 'Red Clay Brick',
    category: 'Masonry & Blocks',
    categorySlug: 'masonry',
    unit: '1,000 bricks',
    priceCents: 420000,
    minQty: 5,
    finishes: [
      { id: 'brick-solid', name: 'Solid — 25 × 12 × 6.5 cm' },
      { id: 'brick-perforated', name: 'Perforated — 25 × 12 × 6.5 cm' },
      { id: 'brick-face', name: 'Face-grade Smooth' },
    ],
  },
  {
    id: 'aac-11',
    slug: 'aac-block',
    name: 'AAC Block',
    category: 'Masonry & Blocks',
    categorySlug: 'masonry',
    unit: 'block',
    priceCents: 8200,
    minQty: 50,
    finishes: [
      { id: 'aac-100', name: '100 mm — Autoclaved' },
      { id: 'aac-150', name: '150 mm — Autoclaved' },
      { id: 'aac-200', name: '200 mm — Autoclaved' },
    ],
  },
  {
    id: 'pav-12',
    slug: 'interlocking-pavers',
    name: 'Interlocking Pavers',
    category: 'Masonry & Blocks',
    categorySlug: 'masonry',
    unit: 'm²',
    priceCents: 39500,
    minQty: 20,
    finishes: [
      { id: 'paver-terracotta', name: 'Terracotta — 60 mm' },
      { id: 'paver-grey', name: 'Grey — 60 mm' },
      { id: 'paver-charcoal', name: 'Charcoal — 80 mm' },
    ],
  },
  {
    id: 'xps-13',
    slug: 'xps-insulation',
    name: 'XPS Insulation',
    category: 'Insulation & Waterproofing',
    categorySlug: 'insulation',
    unit: 'm²',
    priceCents: 18500,
    minQty: 20,
    finishes: [
      { id: 'xps-30', name: '30 mm — 300 kPa' },
      { id: 'xps-50', name: '50 mm — 300 kPa' },
      { id: 'xps-50-hd', name: '50 mm — 500 kPa' },
    ],
  },
  {
    id: 'wpm-14',
    slug: 'waterproofing-membrane',
    name: 'Waterproofing Membrane',
    category: 'Insulation & Waterproofing',
    categorySlug: 'insulation',
    unit: 'roll — 10 m²',
    priceCents: 345000,
    minQty: 2,
    finishes: [
      { id: 'mem-app-4', name: '4 mm — APP Torch-on' },
      { id: 'mem-sbs-4', name: '4 mm — SBS Torch-on' },
      { id: 'mem-self-3', name: '3 mm — Self-adhesive' },
    ],
  },
  {
    id: 'pft-15',
    slug: 'porcelain-facade-tile',
    name: 'Porcelain Facade Tile',
    category: 'Finishes & Facade Systems',
    categorySlug: 'finishes',
    unit: 'm²',
    priceCents: 52000,
    minQty: 25,
    finishes: [
      { id: 'pft-ivory', name: 'Ivory Matte — 60 × 60' },
      { id: 'pft-sand', name: 'Sand Satin — 60 × 120' },
      { id: 'pft-charcoal', name: 'Charcoal Structured — 60 × 120' },
    ],
  },
  {
    id: 'fcb-16',
    slug: 'fibre-cement-board',
    name: 'Fibre Cement Board',
    category: 'Finishes & Facade Systems',
    categorySlug: 'finishes',
    unit: 'sheet — 1220 × 2440',
    priceCents: 145000,
    minQty: 10,
    finishes: [
      { id: 'fcb-08', name: '8 mm — Eaves & Soffits' },
      { id: 'fcb-10', name: '10 mm — Rainscreen' },
      { id: 'fcb-12', name: '12 mm — Commercial' },
    ],
  },
]

export const CATALOG_BY_ID = new Map(CATALOG.map((product) => [product.id, product]))
export const CATALOG_BY_SLUG = new Map(CATALOG.map((product) => [product.slug, product]))

export function findFinish(product: CatalogProduct, finishId: string): CatalogFinish | undefined {
  return product.finishes.find((finish) => finish.id === finishId)
}
