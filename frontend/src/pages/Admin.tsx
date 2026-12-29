import { ArrowRight, Download, LogOut, RefreshCw } from 'lucide-react'
import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Field, FormAlert } from '../components/FormControls'
import { useStore } from '../context/StoreContext'
import {
  API_URL,
  STORAGE,
  apiEnabled,
  apiRequest,
  errorMessage,
  isApiError,
  type ContactMessageDto,
  type OrderDto,
  type SampleRequestDto,
  type TradeApplicationDto,
} from '../lib/api'
import { deliveryLabel, formatDate, money, orderStatusLabel, paymentLabel } from '../lib/format'
import { usePageTitle } from '../lib/hooks'

type Tab = 'orders' | 'samples' | 'trade' | 'messages' | 'subscribers'

const TABS: { id: Tab; label: string }[] = [
  { id: 'orders', label: 'Orders' },
  { id: 'samples', label: 'Samples' },
  { id: 'trade', label: 'Contractors' },
  { id: 'messages', label: 'Messages' },
  { id: 'subscribers', label: 'Subscribers' },
]

const EXPORT_PATH: Record<Tab, string> = {
  orders: 'orders',
  samples: 'samples',
  trade: 'trade-applications',
  messages: 'messages',
  subscribers: 'subscribers',
}

const ORDER_STATUSES = ['requested', 'confirmed', 'in_production', 'shipped', 'completed', 'cancelled'] as const
const SAMPLE_STATUSES = ['requested', 'processing', 'dispatched', 'cancelled'] as const
const TRADE_STATUSES = ['received', 'reviewing', 'approved', 'declined'] as const
const MESSAGE_STATUSES = ['new', 'read', 'replied', 'archived'] as const

interface Overview {
  stats: {
    orders: { total: number; open: number; value: number }
    samples: { total: number; open: number }
    tradeApplications: { total: number; open: number }
    messages: { total: number; open: number }
    subscribers: { total: number }
  }
  recentOrders: OrderDto[]
}

interface ListResponse<T> {
  items: T[]
  total: number
}

interface Subscriber {
  email: string
  createdAt: string
}

function readToken(): string {
  try {
    return sessionStorage.getItem(STORAGE.adminToken) ?? ''
  } catch {
    return ''
  }
}

function storeToken(token: string): void {
  try {
    if (token) sessionStorage.setItem(STORAGE.adminToken, token)
    else sessionStorage.removeItem(STORAGE.adminToken)
  } catch {
    // ignore storage failures
  }
}

function addressText(shipping: OrderDto['shipping']): string {
  return [
    shipping.addressLine1,
    shipping.addressLine2,
    [shipping.city, shipping.region, shipping.postalCode].filter(Boolean).join(', '),
    shipping.country,
  ]
    .filter(Boolean)
    .join(', ')
}

function StatusSelect({
  value,
  options,
  onChange,
}: {
  value: string
  options: readonly string[]
  onChange: (value: string) => void
}) {
  return (
    <select
      className="status-select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      aria-label="Update status"
    >
      {options.map((option) => (
        <option key={option} value={option}>
          {orderStatusLabel(option)}
        </option>
      ))}
    </select>
  )
}

export function Admin() {
  usePageTitle('Trade desk')
  const { toast } = useStore()
  const [token, setToken] = useState(readToken)
  const [authState, setAuthState] = useState<'checking' | 'anon' | 'authed'>(() =>
    apiEnabled && readToken() ? 'checking' : 'anon',
  )
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [loginError, setLoginError] = useState('')
  const [loggingIn, setLoggingIn] = useState(false)

  const [tab, setTab] = useState<Tab>('orders')
  const [overview, setOverview] = useState<Overview | null>(null)
  const [orders, setOrders] = useState<OrderDto[]>([])
  const [samples, setSamples] = useState<SampleRequestDto[]>([])
  const [trade, setTrade] = useState<TradeApplicationDto[]>([])
  const [messages, setMessages] = useState<ContactMessageDto[]>([])
  const [subscribers, setSubscribers] = useState<Subscriber[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [exporting, setExporting] = useState('')

  const clearSession = useCallback(() => {
    storeToken('')
    setToken('')
    setAuthState('anon')
    setOverview(null)
    setOrders([])
    setSamples([])
    setTrade([])
    setMessages([])
    setSubscribers([])
  }, [])

  // Verify a stored token when the page loads.
  useEffect(() => {
    if (!apiEnabled) return
    if (!token) {
      setAuthState('anon')
      return
    }
    let cancelled = false
    apiRequest<{ user: { email: string } }>('/api/admin/me', { token })
      .then(() => {
        if (!cancelled) setAuthState('authed')
      })
      .catch(() => {
        if (!cancelled) clearSession()
      })
    return () => {
      cancelled = true
    }
  }, [token, clearSession])

  const loadTab = useCallback(
    async (activeToken: string, activeTab: Tab) => {
      setLoading(true)
      setError('')
      try {
        const overviewPromise = apiRequest<Overview>('/api/admin/overview', { token: activeToken })
        let listPromise: Promise<unknown> = Promise.resolve()
        if (activeTab === 'orders') {
          listPromise = apiRequest<ListResponse<OrderDto>>('/api/admin/orders?limit=100', { token: activeToken }).then(
            (data) => setOrders(data.items),
          )
        } else if (activeTab === 'samples') {
          listPromise = apiRequest<ListResponse<SampleRequestDto>>('/api/admin/samples?limit=100', {
            token: activeToken,
          }).then((data) => setSamples(data.items))
        } else if (activeTab === 'trade') {
          listPromise = apiRequest<ListResponse<TradeApplicationDto>>('/api/admin/trade-applications?limit=100', {
            token: activeToken,
          }).then((data) => setTrade(data.items))
        } else if (activeTab === 'messages') {
          listPromise = apiRequest<ListResponse<ContactMessageDto>>('/api/admin/messages?limit=100', {
            token: activeToken,
          }).then((data) => setMessages(data.items))
        } else {
          listPromise = apiRequest<ListResponse<Subscriber>>('/api/admin/newsletter', { token: activeToken }).then(
            (data) => setSubscribers(data.items),
          )
        }
        const [overviewData] = await Promise.all([overviewPromise, listPromise])
        setOverview(overviewData)
      } catch (err) {
        if (isApiError(err) && (err.status === 401 || err.status === 403)) {
          clearSession()
          setLoginError('Your session has expired. Please sign in again.')
        } else {
          setError(errorMessage(err))
        }
      } finally {
        setLoading(false)
      }
    },
    [clearSession],
  )

  useEffect(() => {
    if (authState === 'authed' && token) void loadTab(token, tab)
  }, [authState, token, tab, loadTab])

  const handleLogin = async (event: FormEvent) => {
    event.preventDefault()
    setLoginError('')
    if (!loginEmail.trim() || !loginPassword) {
      setLoginError('Enter your email and password.')
      return
    }
    setLoggingIn(true)
    try {
      const data = await apiRequest<{ token: string }>('/api/admin/login', {
        method: 'POST',
        body: { email: loginEmail.trim(), password: loginPassword },
      })
      storeToken(data.token)
      setLoginPassword('')
      setAuthState('authed')
      setTab('orders')
      setToken(data.token)
    } catch (err) {
      setLoginError(errorMessage(err))
    } finally {
      setLoggingIn(false)
    }
  }

  const updateStatus = async (
    entity: 'orders' | 'samples' | 'trade' | 'messages',
    reference: string,
    status: string,
  ) => {
    try {
      if (entity === 'orders') {
        const data = await apiRequest<{ order: OrderDto }>(`/api/admin/orders/${reference}`, {
          method: 'PATCH',
          token,
          body: { status },
        })
        setOrders((items) => items.map((item) => (item.reference === reference ? data.order : item)))
      } else if (entity === 'samples') {
        const data = await apiRequest<{ sampleRequest: SampleRequestDto }>(`/api/admin/samples/${reference}`, {
          method: 'PATCH',
          token,
          body: { status },
        })
        setSamples((items) => items.map((item) => (item.reference === reference ? data.sampleRequest : item)))
      } else if (entity === 'trade') {
        const data = await apiRequest<{ application: TradeApplicationDto }>(
          `/api/admin/trade-applications/${reference}`,
          { method: 'PATCH', token, body: { status } },
        )
        setTrade((items) => items.map((item) => (item.reference === reference ? data.application : item)))
      } else {
        const data = await apiRequest<{ message: ContactMessageDto }>(`/api/admin/messages/${reference}`, {
          method: 'PATCH',
          token,
          body: { status },
        })
        setMessages((items) => items.map((item) => (item.reference === reference ? data.message : item)))
      }
      toast('Status updated.')
      void apiRequest<Overview>('/api/admin/overview', { token })
        .then(setOverview)
        .catch(() => undefined)
    } catch (err) {
      if (isApiError(err) && err.status === 401) clearSession()
      else toast(errorMessage(err))
    }
  }

  const exportCsv = async () => {
    setExporting(tab)
    try {
      const response = await fetch(`${API_URL}/api/admin/export/${EXPORT_PATH[tab]}`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!response.ok) throw new Error('Export failed. Please try again.')
      const blob = await response.blob()
      const disposition = response.headers.get('Content-Disposition') ?? ''
      const match = /filename="([^"]+)"/.exec(disposition)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = match?.[1] ?? `alsalem-${tab}.csv`
      document.body.appendChild(link)
      link.click()
      link.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Export failed.')
    } finally {
      setExporting('')
    }
  }

  // ---------------------------------------------------- API not configured
  if (!apiEnabled) {
    return (
      <section className="page-hero">
        <div className="container admin-note">
          <div>
            <p className="eyebrow">Trade desk</p>
            <h1 className="display-lg">
              The admin desk needs <em>the API.</em>
            </h1>
          </div>
          <div className="admin-note__body">
            <p className="lead">
              This storefront is running in preview mode, so requests stay in the browser. The admin desk signs in to
              the Al-Salem Store backend to manage real orders, sample requests, contractor applications and messages.
            </p>
            <ol className="admin-note__steps">
              <li>
                <span>01</span>
                <div>
                  <strong>Start the backend</strong>
                  <code>cd backend &amp;&amp; npm install &amp;&amp; npm run dev</code>
                </div>
              </li>
              <li>
                <span>02</span>
                <div>
                  <strong>Point the frontend at it</strong>
                  <code>VITE_API_URL=http://localhost:4000</code> in <code>frontend/.env.local</code>, then run{' '}
                  <code>npm run dev</code>.
                </div>
              </li>
              <li>
                <span>03</span>
                <div>
                  <strong>Sign in here</strong>
                  <p>
                    Development credentials are <code>admin@alsalem.store</code> / <code>alsalem-admin-dev</code> unless
                    you changed them in <code>backend/.env</code>.
                  </p>
                </div>
              </li>
            </ol>
            <p className="mode-note">
              In this static preview nothing is sent anywhere. Orders placed in the demo are kept in your browser’s
              local storage only.
            </p>
          </div>
        </div>
      </section>
    )
  }

  // ---------------------------------------------------------- signed out
  if (authState === 'anon') {
    return (
      <>
        <section className="page-hero">
          <div className="container page-hero__grid">
            <div>
              <p className="eyebrow">Trade desk</p>
              <h1 className="display-xl page-hero__title">
                Staff <em>sign in.</em>
              </h1>
            </div>
            <div className="page-hero__aside">
              <p className="lead">
                Manage order requests, sample requests, contractor applications and messages from the Al-Salem Store storefront.
              </p>
              <p className="page-hero__meta">Authorised staff only · sessions expire after 12 hours</p>
            </div>
          </div>
        </section>
        <section className="section section--flush-top">
          <div className="container admin-login">
            <form className="form-card" onSubmit={handleLogin} noValidate>
              <div className="form-card__head">
                <p className="eyebrow">Admin access</p>
                <h2 className="display-sm">Sign in to the trade desk</h2>
              </div>
              {loginError && <FormAlert>{loginError}</FormAlert>}
              <div className="form-grid form-grid--single">
                <Field
                  label="Email"
                  name="adminEmail"
                  type="email"
                  value={loginEmail}
                  onChange={setLoginEmail}
                  autoComplete="username"
                  placeholder="admin@alsalem.store"
                />
                <Field
                  label="Password"
                  name="adminPassword"
                  type="password"
                  value={loginPassword}
                  onChange={setLoginPassword}
                  autoComplete="current-password"
                />
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn--oxide" disabled={loggingIn}>
                  {loggingIn ? 'Signing in…' : 'Sign in'} {!loggingIn && <ArrowRight size={16} aria-hidden="true" />}
                </button>
              </div>
            </form>
            <aside className="admin-login__aside">
              <p className="eyebrow">From the desk</p>
              <ul>
                <li>Confirm order requests and send proforma invoices.</li>
                <li>Move sample requests and contractor applications through review.</li>
                <li>Export any register as a CSV for accounts or the yard.</li>
              </ul>
            </aside>
          </div>
        </section>
      </>
    )
  }

  if (authState === 'checking') {
    return (
      <section className="section">
        <div className="container">
          <p className="eyebrow">Trade desk</p>
          <h1 className="display-md">Checking your session…</h1>
        </div>
      </section>
    )
  }

  if (!overview) {
    return (
      <section className="section">
        <div className="container">
          <p className="eyebrow">Trade desk</p>
          <h1 className="display-md">{error ? 'We could not load the desk.' : 'Loading the desk…'}</h1>
          {error && <FormAlert>{error}</FormAlert>}
          {error && (
            <div className="form-actions">
              <button type="button" className="btn" onClick={() => loadTab(token, tab)}>
                Try again
              </button>
            </div>
          )}
        </div>
      </section>
    )
  }

  const stats = overview.stats

  return (
    <>
      <section className="admin-head">
        <div className="container admin-head__inner">
          <div>
            <p className="eyebrow">Trade desk</p>
            <h1 className="display-lg">
              Good to see you, <em>the desk is live.</em>
            </h1>
          </div>
          <div className="admin-head__actions">
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => loadTab(token, tab)}
              disabled={loading}
            >
              <RefreshCw size={14} aria-hidden="true" /> {loading ? 'Refreshing…' : 'Refresh'}
            </button>
            <button type="button" className="btn btn--sm" onClick={clearSession}>
              <LogOut size={14} aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      </section>

      <section className="admin">
        <div className="container">
          <div className="admin-stats">
            <div className="admin-stat">
              <span className="admin-stat__label">Orders</span>
              <strong className="admin-stat__value">{stats.orders.total}</strong>
              <span className="admin-stat__sub">
                {stats.orders.open} open · {money(stats.orders.value)} requested
              </span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Sample requests</span>
              <strong className="admin-stat__value">{stats.samples.total}</strong>
              <span className="admin-stat__sub">{stats.samples.open} awaiting dispatch</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Contractor applications</span>
              <strong className="admin-stat__value">{stats.tradeApplications.total}</strong>
              <span className="admin-stat__sub">{stats.tradeApplications.open} under review</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Messages</span>
              <strong className="admin-stat__value">{stats.messages.total}</strong>
              <span className="admin-stat__sub">{stats.messages.open} unread</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat__label">Subscribers</span>
              <strong className="admin-stat__value">{stats.subscribers.total}</strong>
              <span className="admin-stat__sub">The Site Bulletin</span>
            </div>
          </div>

          <div className="admin-tabs" role="tablist" aria-label="Desk sections">
            {TABS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`admin-tab${tab === item.id ? ' is-active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                {item.label}
                <span>
                  {item.id === 'orders'
                    ? stats.orders.total
                    : item.id === 'samples'
                      ? stats.samples.total
                      : item.id === 'trade'
                        ? stats.tradeApplications.total
                        : item.id === 'messages'
                          ? stats.messages.total
                          : stats.subscribers.total}
                </span>
              </button>
            ))}
            <button type="button" className="btn btn--ghost btn--sm admin-tabs__export" onClick={exportCsv} disabled={exporting !== ''}>
              <Download size={14} aria-hidden="true" /> {exporting ? 'Preparing…' : 'Export CSV'}
            </button>
          </div>

          {error && <FormAlert>{error}</FormAlert>}
          {loading && <p className="admin-loading">Refreshing the register…</p>}

          {tab === 'orders' && (
            <div className="admin-list">
              {orders.length === 0 && !loading ? (
                <div className="admin-empty">No order requests yet. They will appear here as soon as the storefront sends one.</div>
              ) : (
                orders.map((order) => (
                  <article className="admin-card" key={order.reference}>
                    <header className="admin-card__head">
                      <div>
                        <p className="eyebrow">Order request · {formatDate(order.createdAt)}</p>
                        <h3>{order.reference}</h3>
                      </div>
                      <StatusSelect
                        value={order.status}
                        options={ORDER_STATUSES}
                        onChange={(status) => updateStatus('orders', order.reference, status)}
                      />
                    </header>
                    <div className="admin-card__grid">
                      <div>
                        <h4>Customer</h4>
                        <p>
                          {order.customer.firstName} {order.customer.lastName}
                          {order.customer.company ? ` · ${order.customer.company}` : ''}
                          <br />
                          <a href={`mailto:${order.customer.email}`}>{order.customer.email}</a>
                          {order.customer.phone ? ` · ${order.customer.phone}` : ''}
                          <br />
                          {order.customer.customerType === 'practice' ? 'Contractor / company' : 'Private client'}
                          {order.customer.vatNumber ? ` · VAT ${order.customer.vatNumber}` : ''}
                        </p>
                      </div>
                      <div>
                        <h4>Deliver to</h4>
                        <p>{addressText(order.shipping)}</p>
                        <h4>Delivery &amp; payment</h4>
                        <p>
                          {deliveryLabel(order.deliveryMethod)} · {paymentLabel(order.paymentMethod)}
                        </p>
                      </div>
                      <div>
                        <h4>Project</h4>
                        <p>
                          {[order.project.name, order.project.stage].filter(Boolean).join(' · ') || 'Not specified'}
                          {order.project.notes ? (
                            <>
                              <br />
                              <em>{order.project.notes}</em>
                            </>
                          ) : null}
                        </p>
                      </div>
                    </div>
                    <ul className="admin-items">
                      {order.items.map((item) => (
                        <li key={`${item.productId}:${item.finishId}`}>
                          <span>
                            {item.name} — {item.finishName} · {item.quantity} {item.unit} × {money(item.unitPrice)}
                          </span>
                          <strong>{money(item.lineTotal)}</strong>
                        </li>
                      ))}
                    </ul>
                    <footer className="admin-card__foot">
                      <span>
                        Subtotal {money(order.subtotal)} · Freight {order.freight === 0 ? 'complimentary' : money(order.freight)}
                      </span>
                      <strong>
                        Total {money(order.total)}
                      </strong>
                    </footer>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === 'samples' && (
            <div className="admin-list">
              {samples.length === 0 && !loading ? (
                <div className="admin-empty">No sample box requests yet.</div>
              ) : (
                samples.map((request) => (
                  <article className="admin-card" key={request.reference}>
                    <header className="admin-card__head">
                      <div>
                        <p className="eyebrow">Sample box · {formatDate(request.createdAt)}</p>
                        <h3>{request.reference}</h3>
                      </div>
                      <StatusSelect
                        value={request.status}
                        options={SAMPLE_STATUSES}
                        onChange={(status) => updateStatus('samples', request.reference, status)}
                      />
                    </header>
                    <div className="admin-card__grid">
                      <div>
                        <h4>Contact</h4>
                        <p>
                          {request.contact.firstName} {request.contact.lastName}
                          {request.contact.company ? ` · ${request.contact.company}` : ''}
                          <br />
                          <a href={`mailto:${request.contact.email}`}>{request.contact.email}</a>
                          {request.contact.phone ? ` · ${request.contact.phone}` : ''}
                        </p>
                      </div>
                      <div>
                        <h4>Deliver to</h4>
                        <p>{addressText(request.shipping)}</p>
                      </div>
                      <div>
                        <h4>Project notes</h4>
                        <p>{request.projectNotes || '—'}</p>
                      </div>
                    </div>
                    <ul className="admin-items">
                      {request.items.map((item) => (
                        <li key={`${item.productId}:${item.finishId}`}>
                          <span>
                            {item.name} — {item.finishName}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === 'trade' && (
            <div className="admin-list">
              {trade.length === 0 && !loading ? (
                <div className="admin-empty">No contractor applications yet.</div>
              ) : (
                trade.map((application) => (
                  <article className="admin-card" key={application.reference}>
                    <header className="admin-card__head">
                      <div>
                        <p className="eyebrow">Contractor application · {formatDate(application.createdAt)}</p>
                        <h3>
                          {application.practiceName} <span className="admin-card__ref">{application.reference}</span>
                        </h3>
                      </div>
                      <StatusSelect
                        value={application.status}
                        options={TRADE_STATUSES}
                        onChange={(status) => updateStatus('trade', application.reference, status)}
                      />
                    </header>
                    <div className="admin-card__grid">
                      <div>
                        <h4>Contact</h4>
                        <p>
                          {application.firstName} {application.lastName} · {application.role}
                          <br />
                          <a href={`mailto:${application.email}`}>{application.email}</a>
                          {application.phone ? ` · ${application.phone}` : ''}
                        </p>
                      </div>
                      <div>
                        <h4>Company</h4>
                        <p>
                          {application.country}
                          {application.website ? (
                            <>
                              <br />
                              <a href={application.website} target="_blank" rel="noreferrer">
                                {application.website}
                              </a>
                            </>
                          ) : null}
                          <br />
                          Spend: {application.annualSpend}
                        </p>
                      </div>
                      <div>
                        <h4>Typical projects</h4>
                        <p>{application.projectTypes || '—'}</p>
                        {application.message && (
                          <>
                            <h4>Message</h4>
                            <p>
                              <em>{application.message}</em>
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === 'messages' && (
            <div className="admin-list">
              {messages.length === 0 && !loading ? (
                <div className="admin-empty">No messages yet.</div>
              ) : (
                messages.map((message) => (
                  <article className="admin-card" key={message.reference}>
                    <header className="admin-card__head">
                      <div>
                        <p className="eyebrow">
                          {message.topic || 'General enquiry'} · {formatDate(message.createdAt)}
                        </p>
                        <h3>
                          {message.name} <span className="admin-card__ref">{message.reference}</span>
                        </h3>
                      </div>
                      <StatusSelect
                        value={message.status}
                        options={MESSAGE_STATUSES}
                        onChange={(status) => updateStatus('messages', message.reference, status)}
                      />
                    </header>
                    <p className="admin-card__message">{message.message}</p>
                    <footer className="admin-card__foot">
                      <span>
                        {message.company ? `${message.company} · ` : ''}
                        <a href={`mailto:${message.email}`}>{message.email}</a>
                      </span>
                    </footer>
                  </article>
                ))
              )}
            </div>
          )}

          {tab === 'subscribers' && (
            <div className="admin-list">
              {subscribers.length === 0 && !loading ? (
                <div className="admin-empty">No newsletter subscribers yet.</div>
              ) : (
                <div className="admin-subs">
                  {subscribers.map((subscriber) => (
                    <div className="admin-sub" key={subscriber.email}>
                      <a href={`mailto:${subscriber.email}`}>{subscriber.email}</a>
                      <span>Joined {formatDate(subscriber.createdAt)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>
    </>
  )
}
