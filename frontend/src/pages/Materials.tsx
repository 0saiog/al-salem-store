import { ArrowRight, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ProductCard } from '../components/ProductCard'
import { Reveal } from '../components/Reveal'
import { CATEGORIES, PRODUCTS, type Product } from '../data/products'
import { cx, money } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'name'

const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: 'featured', label: 'Featured first' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name: A to Z' },
]

const CATEGORY_SLUGS = new Set(CATEGORIES.map((category) => category.slug))

function haystack(product: Product): string {
  return [
    product.name,
    product.category,
    product.tagline,
    product.origin,
    ...product.finishes.map((finish) => finish.name),
    ...product.applications,
    ...product.badges,
  ]
    .join(' ')
    .toLowerCase()
}

export function Materials() {
  usePageTitle('Materials')
  const [searchParams, setSearchParams] = useSearchParams()
  const rawCategory = searchParams.get('category') ?? 'all'
  const activeCategory = CATEGORY_SLUGS.has(rawCategory) ? rawCategory : 'all'
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState<SortKey>('featured')

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(searchParams)
    if (slug === 'all') next.delete('category')
    else next.set('category', slug)
    setSearchParams(next, { replace: true })
  }

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const product of PRODUCTS) map.set(product.categorySlug, (map.get(product.categorySlug) ?? 0) + 1)
    return map
  }, [])

  const tokens = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query])

  const filtered = useMemo(() => {
    const list = PRODUCTS.filter((product) => {
      if (activeCategory !== 'all' && product.categorySlug !== activeCategory) return false
      if (tokens.length === 0) return true
      const text = haystack(product)
      return tokens.every((token) => text.includes(token))
    })
    if (sort === 'price-asc') return [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') return [...list].sort((a, b) => b.price - a.price)
    if (sort === 'name') return [...list].sort((a, b) => a.name.localeCompare(b.name))
    return list
  }, [activeCategory, tokens, sort])

  const lowestPrice = Math.min(...PRODUCTS.map((product) => product.price))
  const hasFilters = activeCategory !== 'all' || query.trim() !== ''
  const activeName = CATEGORIES.find((category) => category.slug === activeCategory)?.name

  const clearAll = () => {
    setQuery('')
    setSort('featured')
    setCategory('all')
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">The catalogue</p>
            <h1 className="display-xl page-hero__title">
              All <em>materials.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              Sixteen core materials for Egyptian construction — from bagged cement and rebar to masonry,
              insulation and façade systems. Filter by family, search by grade or use, then add to your order
              request or ask for a sample.
            </p>
            <p className="page-hero__meta">
              {PRODUCTS.length} materials · {CATEGORIES.length} families · From {money(lowestPrice)} · Prices in EGP
            </p>
          </div>
        </div>
      </section>

      <section className="catalog">
        <div className="container">
          <div className="catalog__pills" role="group" aria-label="Filter by material family">
            <button
              type="button"
              className={cx('pill', activeCategory === 'all' && 'is-active')}
              aria-pressed={activeCategory === 'all'}
              onClick={() => setCategory('all')}
            >
              All <span>{PRODUCTS.length}</span>
            </button>
            {CATEGORIES.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={cx('pill', activeCategory === category.slug && 'is-active')}
                aria-pressed={activeCategory === category.slug}
                onClick={() => setCategory(category.slug)}
              >
                {category.name} <span>{counts.get(category.slug) ?? 0}</span>
              </button>
            ))}
          </div>

          <div className="catalog__toolbar">
            <label className="catalog-search">
              <Search size={17} aria-hidden="true" />
              <span className="sr-only">Search materials</span>
              <input
                type="search"
                placeholder="Search by name, grade or application…"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              {query && (
                <button type="button" onClick={() => setQuery('')} aria-label="Clear search">
                  <X size={15} aria-hidden="true" />
                </button>
              )}
            </label>
            <div className="catalog__sort">
              <label htmlFor="catalog-sort">Sort</label>
              <select
                id="catalog-sort"
                value={sort}
                onChange={(event) => setSort(event.target.value as SortKey)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="catalog__summary">
            <p aria-live="polite">
              Showing <strong>{filtered.length}</strong> of {PRODUCTS.length} materials
              {activeName ? ` in ${activeName}` : ''}
              {query.trim() ? ` matching “${query.trim()}”` : ''}
            </p>
            {hasFilters && (
              <button type="button" className="text-btn" onClick={clearAll}>
                Clear filters <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          {filtered.length === 0 ? (
            <div className="empty-state">
              <p className="eyebrow">Nothing matches</p>
              <h2 className="display-sm">Try a different grade, family or application.</h2>
              <p>
                Searches like “cement”, “rebar”, “brick”, “XPS” or “roof” usually land somewhere. Or browse the full
                catalogue.
              </p>
              <button type="button" className="btn" onClick={clearAll}>
                Show all materials <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="product-grid product-grid--3 catalog__grid">
              {filtered.map((product, index) => (
                <Reveal key={product.id} delay={(index % 3) * 60}>
                  <ProductCard product={product} />
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="cta-band">
        <div className="container cta-band__inner">
          <div>
            <p className="eyebrow eyebrow--light">Not sure yet?</p>
            <h2 className="display-md">
              Check the specification <em>before you commit.</em>
            </h2>
            <p>
              Choose up to six samples and we’ll prepare a sample pack for you — complimentary, dispatched from our
              Shaq El-Thoaban yard within two working days.
            </p>
          </div>
          <Link to="/samples" className="btn btn--light">
            Request a sample pack <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </>
  )
}
