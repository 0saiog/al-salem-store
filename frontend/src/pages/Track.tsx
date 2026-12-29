import { ArrowRight, Search } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Field, FormAlert } from '../components/FormControls'
import {
  apiEnabled,
  errorMessage,
  isApiError,
  lookupOrder,
  readLastOrder,
  type OrderDto,
} from '../lib/api'
import { deliveryLabel, formatDate, money, orderStatusLabel, paymentLabel } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import { isEmail, type Errors } from '../lib/validation'

export function Track() {
  usePageTitle('Track a request')
  const [searchParams] = useSearchParams()
  const lastOrder = readLastOrder()
  const [reference, setReference] = useState(searchParams.get('ref') ?? lastOrder?.reference ?? '')
  const [email, setEmail] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [loading, setLoading] = useState(false)
  const [order, setOrder] = useState<OrderDto | null>(null)

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const nextErrors: Errors = {}
    if (!reference.trim()) nextErrors.reference = 'Order reference is required.'
    if (!email.trim()) nextErrors.email = 'Email address is required.'
    else if (!isEmail(email)) nextErrors.email = 'Enter a valid email address.'
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }
    setErrors({})
    setLoading(true)
    try {
      const found = await lookupOrder(reference, email)
      if (!found) {
        setOrder(null)
        setFormError('No request found for that reference and email. Check both and try again.')
      } else {
        setOrder(found)
      }
    } catch (error) {
      setOrder(null)
      setFormError(
        isApiError(error) && error.status === 404
          ? 'No request found for that reference and email. Check both and try again.'
          : errorMessage(error),
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">Order lookup</p>
            <h1 className="display-xl page-hero__title">
              Track a <em>request.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              Enter the reference from your order request and the email address you used. We’ll show its current
              status, lines and delivery details.
            </p>
            <p className="page-hero__meta">References look like ALS-261228-AB12</p>
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container track-layout">
          <form className="form-card track-form" onSubmit={handleSubmit} noValidate>
            <div className="form-card__head">
              <p className="eyebrow">Find your request</p>
              <h2 className="display-sm">Reference &amp; email</h2>
            </div>
            {formError && <FormAlert>{formError}</FormAlert>}
            <div className="form-grid form-grid--single">
              <Field
                label="Order reference"
                name="reference"
                value={reference}
                onChange={(value) => {
                  setReference(value.toUpperCase())
                  if (errors.reference) setErrors({})
                }}
                error={errors.reference}
                placeholder="ALS-261228-AB12"
                autoComplete="off"
              />
              <Field
                label="Email address"
                name="email"
                type="email"
                value={email}
                onChange={(value) => {
                  setEmail(value)
                  if (errors.email) setErrors({})
                }}
                error={errors.email}
                placeholder="The email you ordered with"
                autoComplete="email"
                inputMode="email"
              />
            </div>
            <div className="form-actions">
              <button type="submit" className="btn btn--oxide" disabled={loading}>
                {loading ? 'Looking up…' : 'Find request'} {!loading && <Search size={15} aria-hidden="true" />}
              </button>
              {lastOrder && (
                <p className="form-actions__note">
                  Your last reference {lastOrder.reference} is filled in — enter its email to view it.
                </p>
              )}
            </div>
            {!apiEnabled && (
              <p className="mode-note">
                Preview mode — requests made in this browser can be looked up here with their reference and email.
              </p>
            )}
          </form>

          <div className="track-result" aria-live="polite">
            {order ? (
              <div className="panel track-card">
                <div className="panel__head">
                  <p className="eyebrow">Order request</p>
                  <span className="status-pill">{orderStatusLabel(order.status)}</span>
                </div>
                <h2 className="display-sm track-card__ref">{order.reference}</h2>
                <p className="track-card__meta">
                  Requested {formatDate(order.createdAt)} · {deliveryLabel(order.deliveryMethod)} ·{' '}
                  {paymentLabel(order.paymentMethod)}
                </p>

                <ul className="track-lines">
                  {order.items.map((item) => (
                    <li key={`${item.productId}:${item.finishId}`}>
                      <div>
                        <strong>{item.name}</strong>
                        <span>
                          {item.finishName} · {item.quantity} {item.unit} × {money(item.unitPrice)}
                        </span>
                      </div>
                      <span>{money(item.lineTotal)}</span>
                    </li>
                  ))}
                </ul>
                <dl className="confirm-totals">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{money(order.subtotal)}</dd>
                  </div>
                  <div>
                    <dt>Estimated freight</dt>
                    <dd>{order.freight === 0 ? 'Complimentary' : money(order.freight)}</dd>
                  </div>
                  <div className="confirm-totals__total">
                    <dt>Estimated total</dt>
                    <dd>
                      {money(order.total)}
                    </dd>
                  </div>
                </dl>
                <p className="panel__note">
                  Deliver to{' '}
                  {[
                    order.shipping.addressLine1,
                    order.shipping.addressLine2,
                    order.shipping.city,
                    order.shipping.postalCode,
                    order.shipping.country,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                  . Questions? Quote this reference when you <Link to="/contact">contact the trade desk</Link>.
                </p>
              </div>
            ) : (
              <div className="track-placeholder">
                <span className="track-placeholder__icon" aria-hidden="true">
                  <Search size={24} strokeWidth={1.3} />
                </span>
                <h3>Your request details will appear here.</h3>
                <p>
                  Requests are held by the trade desk and updated as they move from received to confirmed, in production
                  and dispatched.
                </p>
                <Link to="/contact" className="text-link">
                  Need help finding your reference? <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
