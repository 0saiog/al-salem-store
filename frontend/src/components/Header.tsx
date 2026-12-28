import { Layers, Menu, Search, ShoppingBag, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import { cx } from '../lib/format'
import { useEscape, useLockBodyScroll } from '../lib/hooks'

const NAV = [
  { to: '/materials', label: 'Materials' },
  { to: '/collections', label: 'Collections' },
  { to: '/projects', label: 'Projects' },
  { to: '/samples', label: 'Samples' },
  { to: '/trade', label: 'Trade' },
]

const MOBILE_NAV = [
  { to: '/materials', label: 'Materials', index: '01' },
  { to: '/collections', label: 'Collections', index: '02' },
  { to: '/projects', label: 'Projects', index: '03' },
  { to: '/samples', label: 'Samples', index: '04' },
  { to: '/trade', label: 'Trade program', index: '05' },
  { to: '/track', label: 'Track a request', index: '06' },
  { to: '/contact', label: 'Contact', index: '07' },
]

export function BrandMark() {
  return (
    <svg className="brand__mark" viewBox="0 0 28 28" aria-hidden="true">
      <rect x="2" y="4" width="24" height="4" fill="currentColor" />
      <rect x="2" y="10" width="17" height="4" fill="#C6522D" />
      <rect x="2" y="16" width="24" height="4" fill="currentColor" />
      <rect x="9" y="22" width="17" height="4" fill="currentColor" />
    </svg>
  )
}

export function Header() {
  const { openDrawer, openSearch, orderCount, sampleCount } = useStore()
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useLockBodyScroll(menuOpen)
  useEscape(menuOpen, () => setMenuOpen(false))

  useEffect(() => {
    setMenuOpen(false)
  }, [location.pathname])

  return (
    <>
      <header className="site-header">
        <div className="announce">
          <p>
            <span className="announce__dot" aria-hidden="true" />
            Complimentary sample box · up to six finishes
            <span className="announce__extra"> · standard freight free over $1,500</span>
          </p>
        </div>
        <div className="container header-inner">
          <Link to="/" className="brand" aria-label="STRATA — home">
            <BrandMark />
            <span className="brand__text">
              <span className="brand__word">STRATA</span>
              <span className="brand__sub">Architectural Materials</span>
            </span>
          </Link>

          <nav className="primary-nav" aria-label="Primary">
            {NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) => cx('primary-nav__link', isActive && 'is-active')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="header-actions">
            <button type="button" className="header-icon" onClick={openSearch} aria-label="Search materials">
              <Search size={18} aria-hidden="true" />
              <span className="header-icon__label">Search</span>
            </button>
            <button
              type="button"
              className="header-icon"
              onClick={() => openDrawer('samples')}
              aria-label={`Open sample box, ${sampleCount} of 6 finishes`}
            >
              <Layers size={18} aria-hidden="true" />
              <span className="header-icon__label">Samples</span>
              <span className="count">{sampleCount}</span>
            </button>
            <button
              type="button"
              className="header-icon header-icon--order"
              onClick={() => openDrawer('order')}
              aria-label={`Open order, ${orderCount} lines`}
            >
              <ShoppingBag size={18} aria-hidden="true" />
              <span className="header-icon__label">Order</span>
              <span className="count">{orderCount}</span>
            </button>
            <button
              type="button"
              className="header-burger"
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              aria-expanded={menuOpen}
            >
              <Menu size={22} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Site menu">
          <div className="mobile-menu__bar container">
            <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
              <BrandMark />
              <span className="brand__text">
                <span className="brand__word">STRATA</span>
                <span className="brand__sub">Architectural Materials</span>
              </span>
            </Link>
            <button type="button" className="mobile-menu__close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
              <X size={24} aria-hidden="true" />
            </button>
          </div>
          <nav className="mobile-menu__nav container" aria-label="Mobile">
            {MOBILE_NAV.map((item, i) => (
              <Link
                key={item.to}
                to={item.to}
                className="mobile-menu__link"
                onClick={() => setMenuOpen(false)}
                style={{ transitionDelay: `${60 + i * 35}ms` }}
              >
                <span className="mobile-menu__index">{item.index}</span>
                <span className="mobile-menu__label">{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="mobile-menu__foot container">
            <Link to="/samples" className="btn btn--oxide" onClick={() => setMenuOpen(false)}>
              Order a sample box
            </Link>
            <p>
              Trade desk · <a href="mailto:trade@strata.supply">trade@strata.supply</a>
            </p>
          </div>
        </div>
      )}
    </>
  )
}
