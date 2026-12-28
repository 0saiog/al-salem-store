import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/hooks'

export function NotFound() {
  usePageTitle('Page not found')
  return (
    <section className="not-found">
      <div className="container not-found__inner">
        <p className="eyebrow">Error 404</p>
        <h1 className="display-xl">
          This page has been <em>decommissioned.</em>
        </h1>
        <p className="lead">
          The material may have moved, or the link was mistyped. Everything in the library is one click away.
        </p>
        <div className="not-found__actions">
          <Link to="/" className="btn">
            Back to home
          </Link>
          <Link to="/materials" className="btn btn--ghost">
            Browse materials <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
