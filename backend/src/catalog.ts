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
 */
export const CATALOG: CatalogProduct[] = [
  {
    id: 'bfc-01',
    slug: 'board-formed-concrete',
    name: 'Board-Formed Concrete',
    category: 'Concrete & Mineral',
    categorySlug: 'concrete-mineral',
    unit: 'm²',
    priceCents: 11800,
    minQty: 10,
    finishes: [
      { id: 'natural-grey', name: 'Natural Grey' },
      { id: 'bone', name: 'Bone' },
      { id: 'charcoal', name: 'Charcoal' },
    ],
  },
  {
    id: 'bmc-02',
    slug: 'basalt-microcement',
    name: 'Basalt Microcement',
    category: 'Concrete & Mineral',
    categorySlug: 'concrete-mineral',
    unit: '20 kg kit',
    priceCents: 7400,
    minQty: 1,
    finishes: [
      { id: 'basalt', name: 'Basalt' },
      { id: 'bone', name: 'Bone' },
      { id: 'umber', name: 'Umber' },
    ],
  },
  {
    id: 'rlp-03',
    slug: 'roman-lime-plaster',
    name: 'Roman Lime Plaster',
    category: 'Concrete & Mineral',
    categorySlug: 'concrete-mineral',
    unit: '20 kg bag',
    priceCents: 5800,
    minQty: 1,
    finishes: [
      { id: 'carrara-white', name: 'Carrara White' },
      { id: 'travertine-warm', name: 'Travertine Warm' },
      { id: 'argilla', name: 'Argilla' },
    ],
  },
  {
    id: 'trv-04',
    slug: 'tidal-travertine',
    name: 'Tidal Travertine',
    category: 'Natural Stone',
    categorySlug: 'natural-stone',
    unit: 'm²',
    priceCents: 14800,
    minQty: 10,
    finishes: [
      { id: 'honed', name: 'Honed' },
      { id: 'brushed', name: 'Brushed' },
      { id: 'split-face', name: 'Split-face' },
    ],
  },
  {
    id: 'vam-05',
    slug: 'verde-alpi-marble',
    name: 'Verde Alpi Marble',
    category: 'Natural Stone',
    categorySlug: 'natural-stone',
    unit: 'm²',
    priceCents: 32000,
    minQty: 6,
    finishes: [
      { id: 'polished', name: 'Polished' },
      { id: 'honed', name: 'Honed' },
      { id: 'leather', name: 'Leather' },
    ],
  },
  {
    id: 'slt-06',
    slug: 'sienna-limestone',
    name: 'Sienna Limestone',
    category: 'Natural Stone',
    categorySlug: 'natural-stone',
    unit: 'm²',
    priceCents: 12400,
    minQty: 10,
    finishes: [
      { id: 'brushed', name: 'Brushed' },
      { id: 'honed', name: 'Honed' },
      { id: 'sandblasted', name: 'Sandblasted' },
    ],
  },
  {
    id: 'foc-07',
    slug: 'fumed-oak-cladding',
    name: 'Fumed Oak Cladding',
    category: 'Timber',
    categorySlug: 'timber',
    unit: 'm²',
    priceCents: 13200,
    minQty: 10,
    finishes: [
      { id: 'natural-oil', name: 'Natural Oil' },
      { id: 'smoked', name: 'Smoked' },
      { id: 'fumed', name: 'Fumed' },
    ],
  },
  {
    id: 'slr-08',
    slug: 'silver-larch-rainscreen',
    name: 'Silver Larch Rainscreen',
    category: 'Timber',
    categorySlug: 'timber',
    unit: 'm²',
    priceCents: 9600,
    minQty: 15,
    finishes: [
      { id: 'natural', name: 'Natural' },
      { id: 'charred', name: 'Charred' },
      { id: 'white-oil', name: 'White Oil' },
    ],
  },
  {
    id: 'aws-09',
    slug: 'acoustic-walnut-slat',
    name: 'Acoustic Walnut Slat',
    category: 'Timber',
    categorySlug: 'timber',
    unit: 'panel',
    priceCents: 16800,
    minQty: 4,
    finishes: [
      { id: 'natural-walnut', name: 'Natural Walnut' },
      { id: 'smoked-oak', name: 'Smoked Oak' },
      { id: 'black-oak', name: 'Black Oak' },
    ],
  },
  {
    id: 'bss-10',
    slug: 'blackened-steel-sheet',
    name: 'Blackened Steel Sheet',
    category: 'Metal',
    categorySlug: 'metal',
    unit: 'sheet',
    priceCents: 16400,
    minQty: 4,
    finishes: [
      { id: 'blackened', name: 'Blackened' },
      { id: 'waxed', name: 'Waxed' },
      { id: 'patinated', name: 'Patinated' },
    ],
  },
  {
    id: 'pbp-11',
    slug: 'patinated-bronze-panel',
    name: 'Patinated Bronze Panel',
    category: 'Metal',
    categorySlug: 'metal',
    unit: 'm²',
    priceCents: 28600,
    minQty: 4,
    finishes: [
      { id: 'brushed-bronze', name: 'Brushed Bronze' },
      { id: 'dark-patina', name: 'Dark Patina' },
      { id: 'satin-brass', name: 'Satin Brass' },
    ],
  },
  {
    id: 'rdg-12',
    slug: 'reeded-glass',
    name: 'Reeded Glass',
    category: 'Glass & Ceramic',
    categorySlug: 'glass-ceramic',
    unit: 'm²',
    priceCents: 21800,
    minQty: 4,
    finishes: [
      { id: 'clear-reeded', name: 'Clear Reeded' },
      { id: 'low-iron', name: 'Low Iron' },
      { id: 'bronze-tint', name: 'Bronze Tint' },
    ],
  },
  {
    id: 'sgb-13',
    slug: 'seeded-glass-block',
    name: 'Seeded Glass Block',
    category: 'Glass & Ceramic',
    categorySlug: 'glass-ceramic',
    unit: 'block',
    priceCents: 3200,
    minQty: 25,
    finishes: [
      { id: 'clear', name: 'Clear' },
      { id: 'seeded', name: 'Seeded' },
      { id: 'bronze', name: 'Bronze' },
    ],
  },
  {
    id: 'tcb-14',
    slug: 'terracotta-baguette',
    name: 'Terracotta Baguette',
    category: 'Glass & Ceramic',
    categorySlug: 'glass-ceramic',
    unit: 'm²',
    priceCents: 8400,
    minQty: 10,
    finishes: [
      { id: 'natural', name: 'Natural' },
      { id: 'flamed', name: 'Flamed' },
      { id: 'glazed-white', name: 'Glazed White' },
    ],
  },
  {
    id: 'paf-15',
    slug: 'perforated-aluminium-facade',
    name: 'Perforated Aluminium Facade',
    category: 'Facades & Cladding',
    categorySlug: 'facades-cladding',
    unit: 'm²',
    priceCents: 15400,
    minQty: 12,
    finishes: [
      { id: 'mill', name: 'Mill' },
      { id: 'anodised-black', name: 'Anodised Black' },
      { id: 'bone', name: 'Bone Powder-coat' },
    ],
  },
  {
    id: 'fcr-16',
    slug: 'fibre-cement-rainscreen',
    name: 'Fibre Cement Rainscreen',
    category: 'Facades & Cladding',
    categorySlug: 'facades-cladding',
    unit: 'm²',
    priceCents: 7600,
    minQty: 20,
    finishes: [
      { id: 'graphite', name: 'Graphite' },
      { id: 'natural-grey', name: 'Natural Grey' },
      { id: 'chalk', name: 'Chalk' },
    ],
  },
]

export const CATALOG_BY_ID = new Map(CATALOG.map((product) => [product.id, product]))
export const CATALOG_BY_SLUG = new Map(CATALOG.map((product) => [product.slug, product]))

export function findFinish(product: CatalogProduct, finishId: string): CatalogFinish | undefined {
  return product.finishes.find((finish) => finish.id === finishId)
}
