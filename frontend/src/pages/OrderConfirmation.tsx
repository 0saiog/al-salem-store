import { ArrowRight, Check, Printer } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { PRODUCT_BY_SLUG } from '../data/products'
import { apiEnabled, readLastOrder, type OrderDto } from '../lib/api'
import { asset, deliveryLabel, formatDate, money, orderStatusLabel, paymentLabel } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

const NEXT_STEPS = [
  {
    title: 'We check stock and delivery slots',
    text: 'A person reviews every line against the yard and plant schedules and your delivery address.',
  },
  {
    title: 'You receive a proforma invoice',
    text: 'Within one working day, with final delivery, VAT and bank transfer details.',
  },
  {
    title: 'Dispatch is scheduled',
    text: 'On payment — or on approval for contractor accounts — and we confirm the delivery date in writing.',
  },
]

export function OrderConfirmation() {
  usePageTitle('Order request received')
  const location = useLocation()
  const state = location.state as { order?: OrderDto } | null
  const order = state?.order ?? readLastOrder()

  if (!order) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <div className="empty-state empty-state--card">
            <p className="eyebrow">Order request</p>
            <h1 className="display-md">
              No recent request <em>to show.</em>
            </h1>
            <p>
              If you’ve just sent a request, it will appear here straight after checkout. Otherwise you can look it up
              with your reference and email address.
            </p>
            <div className="empty-state__actions">
              <Link to="/track" className="btn">
                Track a request <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/materials" className="btn btn--ghost">
                Browse materials
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const addressLines = [
    order.shipping.addressLine1,
    order.shipping.addressLine2,
    [order.shipping.city, order.shipping.region, order.shipping.postalCode].filter(Boolean).join(', '),
    order.shipping.country,
  ].filter(Boolean)

  const projectLabel = [order.project.name, order.project.stage].filter(Boolean).join(' · ')

  return (
    <section className="confirmation">
      <div className="container">
        <header className="confirmation__head">
          <span className="success-panel__icon" aria-hidden="true">
            <Check size={26} strokeWidth={1.8} />
          </span>
          <p className="eyebrow">Order request · {order.reference}</p>
          <h1 className="display-lg">
            Thank you, <em>{order.customer.firstName}.</em>
          </h1>
          <p className="lead">
            Your request is in. Our trade desk is checking stock, delivery slots and freight now — you’ll receive a
            proforma invoice within one working day. Nothing has been charged.
          </p>
        </header>

        {!apiEnabled && (
          <p className="mode-note mode-note--block">
            Preview mode — this request was saved in this browser only and has not been transmitted to the trade desk.
            Connect the Al-Salem Store API (<code>VITE_API_URL</code>) to deliver live requests.
          </p>
        )}

        <div className="confirmation__layout">
          <div className="confirmation__main">
            <div className="panel">
              <div className="panel__head">
                <p className="eyebrow">Your request</p>
                <span className="status-pill">{orderStatusLabel(order.status)}</span>
              </div>
              <ul className="confirm-lines">
                {order.items.map((item) => {
                  const product = PRODUCT_BY_SLUG.get(item.slug)
                  return (
                    <li className="confirm-line" key={`${item.productId}:${item.finishId}`}>
                      {product && (
                        <img
                          src={asset(product.image)}
                          alt=""
                          width={56}
                          height={70}
                          style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
                        />
                      )}
                      <div className="confirm-line__name">
                        <strong>{item.name}</strong>
                        <span>{item.finishName}</span>
                      </div>
                      <div className="confirm-line__qty">
                        {item.quantity} {item.unit} × {money(item.unitPrice)}
                      </div>
                      <div className="confirm-line__total">{money(item.lineTotal)}</div>
                    </li>
                  )
                })}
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
                Delivery is an estimate. Final delivery, VAT and lead times are confirmed on your proforma invoice.
              </p>
            </div>

            <div className="panel">
              <p className="eyebrow">What happens next</p>
              <ol className="next-steps">
                {NEXT_STEPS.map((step, index) => (
                  <li key={step.title}>
                    <span className="next-steps__index">0{index + 1}</span>
                    <div>
                      <h3>{step.title}</h3>
                      <p>{step.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="confirmation__aside">
            <div className="panel">
              <p className="eyebrow">Request details</p>
              <dl className="detail-list">
                <div>
                  <dt>Reference</dt>
                  <dd>{order.reference}</dd>
                </div>
                <div>
                  <dt>Requested</dt>
                  <dd>{formatDate(order.createdAt)}</dd>
                </div>
                <div>
                  <dt>Contact</dt>
                  <dd>
                    {order.customer.firstName} {order.customer.lastName}
                    {order.customer.company ? ` · ${order.customer.company}` : ''}
                    <br />
                    {order.customer.email}
                    {order.customer.phone ? ` · ${order.customer.phone}` : ''}
                  </dd>
                </div>
                <div>
                  <dt>Deliver to</dt>
                  <dd>
                    {addressLines.map((line) => (
                      <span key={line}>
                        {line}
                        <br />
                      </span>
                    ))}
                  </dd>
                </div>
                <div>
                  <dt>Delivery</dt>
                  <dd>{deliveryLabel(order.deliveryMethod)}</dd>
                </div>
                <div>
                  <dt>Payment</dt>
                  <dd>{paymentLabel(order.paymentMethod)}</dd>
                </div>
                {projectLabel && (
                  <div>
                    <dt>Project</dt>
                    <dd>{projectLabel}</dd>
                  </div>
                )}
                {order.project.notes && (
                  <div>
                    <dt>Notes</dt>
                    <dd>{order.project.notes}</dd>
                  </div>
                )}
              </dl>
            </div>

            <div className="confirmation__actions no-print">
              <Link to={`/track?ref=${encodeURIComponent(order.reference)}`} className="btn btn--full">
                Track this request <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <button type="button" className="btn btn--ghost btn--full" onClick={() => window.print()}>
                <Printer size={15} aria-hidden="true" /> Print summary
              </button>
              <Link to="/materials" className="btn btn--text">
                Continue browsing
              </Link>
            </div>
            <p className="confirmation__help no-print">
              Need to change something? Contact the trade desk and quote <strong>{order.reference}</strong>.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}
