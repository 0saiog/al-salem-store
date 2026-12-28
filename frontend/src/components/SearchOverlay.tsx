import { ArrowUpRight, Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { PRODUCTS, type Product } from '../data/products'
import { asset, money } from '../lib/format'
import { useEscape, useLockBodyScroll } from '../lib/hooks'

const QUICK_SEARCHES = ['Travertine', 'Oak', 'Bronze', 'Glass', 'Terracotta', 'Lime']

function matches(product: Product, tokens: string[]): boolean {
  if (tokens.length === 0) return true
  const haystack = [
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
  return tokens.every((token) => haystack.includes(token))
}

export function SearchOverlay() {
  const { searchOpen, closeSearch } = useStore()
  const [query, setQuery] = useState('')

  useLockBodyScroll(searchOpen)
  useEscape(searchOpen, closeSearch)

  const tokens = useMemo(() => query.toLowerCase().split(/\s+/).filter(Boolean), [query])
  const results = useMemo(() => {
    if (tokens.length === 0) return PRODUCTS.filter((product) => product.featured)
    return PRODUCTS.filter((product) => matches(product, tokens))
  }, [tokens])

  if (!searchOpen) return null

  return (
    <div className="search-overlay" role="dialog" aria-modal="true" aria-label="Search the library">
      <div className="container search-overlay__bar">
        <p className="eyebrow">Search the library</p>
        <button type="button" className="icon-close" onClick={closeSearch} aria-label="Close search">
          <X size={20} aria-hidden="true" />
        </button>
      </div>
      <div className="container search-overlay__inner">
        <div className="search-box">
          <Search size={22} aria-hidden="true" />
          <input
            className="search-box__input"
            type="search"
            placeholder="Travertine, fumed oak, bronze…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            autoFocus
            aria-label="Search materials"
          />
          {query && (
            <button type="button" className="search-box__clear" onClick={() => setQuery('')}>
              Clear
            </button>
          )}
        </div>

        <div className="search-chips" aria-label="Suggested searches">
          <span>Try</span>
          {QUICK_SEARCHES.map((term) => (
            <button key={term} type="button" className="chip" onClick={() => setQuery(term)}>
              {term}
            </button>
          ))}
        </div>

        <p className="search-overlay__count">
          {tokens.length === 0
            ? 'Featured materials'
            : `${results.length} ${results.length === 1 ? 'material' : 'materials'} matching “${query.trim()}”`}
        </p>

        {results.length === 0 ? (
          <div className="search-overlay__empty">
            <h3>Nothing in the library matches that.</h3>
            <p>Try a material family, a finish, or an application such as “floor”, “facade” or “lobby”.</p>
            <button
              type="button"
              className="btn btn--ghost"
              onClick={() => {
                setQuery('')
              }}
            >
              Show featured materials
            </button>
          </div>
        ) : (
          <ul className="search-results">
            {results.map((product) => (
              <li key={product.id}>
                <Link to={`/materials/${product.slug}`} className="search-result" onClick={closeSearch}>
                  <img
                    src={asset(product.image)}
                    alt=""
                    width={64}
                    height={80}
                    loading="lazy"
                    style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
                  />
                  <div className="search-result__text">
                    <p className="search-result__meta">{product.category}</p>
                    <h3>{product.name}</h3>
                    <p className="search-result__tagline">{product.tagline}</p>
                  </div>
                  <div className="search-result__right">
                    <span className="search-result__price">
                      {money(product.price)} <small>/ {product.unit}</small>
                    </span>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
