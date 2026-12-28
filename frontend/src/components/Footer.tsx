import { ArrowRight, Check } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CATEGORIES } from '../data/products'
import { errorMessage, subscribeNewsletter } from '../lib/api'
import { isEmail } from '../lib/validation'
import { BrandMark } from './Header'

export function Footer() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    if (!isEmail(email)) {
      setError('Enter a valid email address.')
      return
    }
    setError('')
    setStatus('sending')
    try {
      const result = await subscribeNewsletter(email)
      setStatus('done')
      setMessage(
        result.alreadySubscribed
          ? 'You are already on the list — thank you.'
          : 'You are on the list. The next Quarry Notes will land in your inbox.',
      )
      setEmail('')
    } catch (err) {
      setStatus('idle')
      setError(errorMessage(err))
    }
  }

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand">
            <Link to="/" className="brand brand--footer" aria-label="STRATA — home">
              <BrandMark />
              <span className="brand__text">
                <span className="brand__word">STRATA</span>
                <span className="brand__sub">Architectural Materials</span>
              </span>
            </Link>
            <p className="footer-brand__copy">
              Hand-finished concrete, stone, timber, metal and glass for people who care how a building feels.
              Sourced with care, finished by hand, delivered to studios worldwide.
            </p>
            <dl className="footer-brand__details">
              <div>
                <dt>Workshop &amp; warehouse</dt>
                <dd>Shaq El-Thoaban, Cairo, Egypt</dd>
              </div>
              <div>
                <dt>Trade desk</dt>
                <dd>
                  <a href="mailto:trade@strata.supply">trade@strata.supply</a>
                </dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>Sunday – Thursday, 09:00 – 17:00 EET</dd>
              </div>
            </dl>
          </div>

          <div className="footer-cols">
            <div className="footer-col">
              <h3 className="footer-col__title">Materials</h3>
              <ul>
                {CATEGORIES.map((category) => (
                  <li key={category.slug}>
                    <Link to={`/materials?category=${category.slug}`}>{category.name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="footer-col">
              <h3 className="footer-col__title">Studio</h3>
              <ul>
                <li><Link to="/collections">Collections</Link></li>
                <li><Link to="/projects">Projects</Link></li>
                <li><Link to="/samples">Sample box</Link></li>
                <li><Link to="/trade">Trade program</Link></li>
                <li><Link to="/track">Track a request</Link></li>
                <li><Link to="/contact">Contact the trade desk</Link></li>
              </ul>
            </div>
            <div className="footer-col">
              <h3 className="footer-col__title">Practical</h3>
              <ul>
                <li><Link to="/contact#faq">Ordering &amp; freight FAQ</Link></li>
                <li><Link to="/samples">Sample policy</Link></li>
                <li><Link to="/checkout">Order request</Link></li>
                <li><Link to="/admin">Trade desk login</Link></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="footer-news">
          <div className="footer-news__intro">
            <p className="eyebrow">The Quarry Notes</p>
            <p className="footer-news__title">New materials, projects and finish notes — once a month, no noise.</p>
          </div>
          {status === 'done' ? (
            <p className="footer-news__success" role="status">
              <Check size={16} aria-hidden="true" /> {message}
            </p>
          ) : (
            <form className="newsletter" onSubmit={handleSubmit} noValidate>
              <label className="sr-only" htmlFor="footer-newsletter-email">
                Email address
              </label>
              <input
                id="footer-newsletter-email"
                className="newsletter__input"
                type="email"
                placeholder="you@practice.com"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value)
                  if (error) setError('')
                }}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'footer-newsletter-error' : undefined}
                autoComplete="email"
              />
              <button type="submit" className="newsletter__btn" disabled={status === 'sending'}>
                {status === 'sending' ? 'Joining…' : 'Subscribe'} <ArrowRight size={15} aria-hidden="true" />
              </button>
              {error && (
                <p className="newsletter__error" id="footer-newsletter-error">
                  {error}
                </p>
              )}
            </form>
          )}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} STRATA Architectural Materials. Demonstration storefront.</p>
          <p className="footer-bottom__meta">
            Prices in USD · Orders confirmed by proforma invoice · Photography via Unsplash &amp; Pexels
          </p>
        </div>
      </div>
    </footer>
  )
}
