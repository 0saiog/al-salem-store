import { ArrowRight, Check } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckboxField,
  Field,
  FormAlert,
  SelectField,
  TextAreaField,
} from '../components/FormControls'
import { Reveal } from '../components/Reveal'
import { TRADE_BENEFITS, TRADE_STEPS } from '../data/content'
import {
  apiEnabled,
  errorMessage,
  isApiError,
  submitTradeApplication,
  type TradeApplicationDto,
} from '../lib/api'
import { asset } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import {
  SPEND_BANDS,
  TRADE_ROLES,
  emptyTradeForm,
  firstError,
  issuesToErrors,
  validateTrade,
  type Errors,
  type TradeFormState,
} from '../lib/validation'

export function Trade() {
  usePageTitle('Contractor accounts')
  const [form, setForm] = useState<TradeFormState>(emptyTradeForm)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<TradeApplicationDto | null>(null)
  const applyRef = useRef<HTMLDivElement>(null)

  const update = <K extends keyof TradeFormState>(key: K, value: TradeFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    if (errors[key]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[key]
        return next
      })
    }
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const nextErrors = validateTrade(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError(firstError(nextErrors) ?? 'Please check the highlighted fields.')
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const application = await submitTradeApplication({ ...form, acceptTerms: true })
      setResult(application)
      window.scrollTo({ top: Math.max(0, (applyRef.current?.offsetTop ?? 0) - 90), behavior: 'smooth' })
    } catch (error) {
      if (isApiError(error) && error.details.length > 0) setErrors(issuesToErrors(error.details))
      setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setForm(emptyTradeForm)
    setErrors({})
    setFormError('')
  }

  return (
    <>
      <section className="trade-hero">
        <div className="container trade-hero__grid">
          <div className="trade-hero__panel">
            <p className="eyebrow eyebrow--light">Contractor accounts</p>
            <h1 className="display-xl">
              For companies that <em>build.</em>
            </h1>
            <p className="lead">
              Volume pricing, scheduled loading slots and a named materials engineer — for contractors, developers, consultants
              and subcontractors who buy building materials again and again.
            </p>
            <div className="trade-hero__actions">
              <a href="#apply" className="btn btn--light">
                Apply for an account <ArrowRight size={16} aria-hidden="true" />
              </a>
              <Link to="/samples" className="btn btn--outline-light">
                Request samples
              </Link>
            </div>
            <dl className="trade-hero__facts">
              <div>
                <dt>5–15%</dt>
                <dd>Contractor pricing off list</dd>
              </div>
              <div>
                <dt>24 hrs</dt>
                <dd>Typical application reply</dd>
              </div>
              <div>
                <dt>Net 30</dt>
                <dd>Credit for approved accounts</dd>
              </div>
            </dl>
          </div>
          <div className="trade-hero__media">
            <img
              src={asset('trade-hero.webp')}
              alt="Site team watching a concrete pour from a mixer truck on an Egyptian construction site"
              width={1600}
              height={1100}
            />
          </div>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <p className="eyebrow">Why companies join</p>
              <h2 className="display-md">
                Your sites, with a materials team <em>behind them.</em>
              </h2>
            </div>
          </div>
          <div className="benefit-grid">
            {TRADE_BENEFITS.map((benefit, index) => (
              <Reveal key={benefit.index} className="benefit-card" delay={index * 70}>
                <span className="benefit-card__index">{benefit.index}</span>
                <h3 className="display-sm">{benefit.title}</h3>
                <p>{benefit.text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--sand" id="apply">
        <div className="container trade-apply" ref={applyRef}>
          <div className="trade-apply__aside">
            <p className="eyebrow">The application</p>
            <h2 className="display-md">
              Three steps to <em>account pricing.</em>
            </h2>
            <p className="lead">
              Membership is free for companies that buy building materials regularly. Every application is read by a
              person — usually answered within one working day.
            </p>
            <ol className="trade-steps">
              {TRADE_STEPS.map((step) => (
                <li key={step.index}>
                  <span className="trade-steps__index">{step.index}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="trade-apply__contact">
              <p className="field__label">Prefer to talk first?</p>
              <p>
                Email <a href="mailto:trade@alsalem.store">trade@alsalem.store</a> or use the{' '}
                <Link to="/contact">contact form</Link>. We reply Sunday to Thursday, 09:00–17:00 EET.
              </p>
            </div>
          </div>

          <div className="form-card">
            {result ? (
              <div className="success-panel">
                <span className="success-panel__icon" aria-hidden="true">
                  <Check size={26} strokeWidth={1.8} />
                </span>
                <p className="eyebrow">Contractor account</p>
                <h3 className="display-sm">Application received.</h3>
                <p className="lead">
                  Thank you, {result.firstName}. Your application for {result.practiceName} is with the trade desk —
                  we’ll reply to {result.email} within one working day.
                </p>
                <dl className="success-details">
                  <div>
                    <dt>Reference</dt>
                    <dd>{result.reference}</dd>
                  </div>
                  <div>
                    <dt>Company</dt>
                    <dd>{result.practiceName}</dd>
                  </div>
                  <div>
                    <dt>Annual material spend</dt>
                    <dd>{result.annualSpend}</dd>
                  </div>
                  <div>
                    <dt>Status</dt>
                    <dd>Received — under review</dd>
                  </div>
                </dl>
                {!apiEnabled && (
                  <p className="mode-note">
                    Preview mode — the API isn’t connected, so this application has been saved in this browser only.
                  </p>
                )}
                <div className="success-panel__actions">
                  <Link to="/materials" className="btn">
                    Browse the catalogue <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <button type="button" className="btn btn--ghost" onClick={reset}>
                    Submit another application
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-card__head">
                  <p className="eyebrow">Application form</p>
                  <h3 className="display-sm">Tell us about your company.</h3>
                </div>
                {formError && <FormAlert>{formError}</FormAlert>}
                <div className="form-grid">
                  <Field
                    label="First name"
                    name="firstName"
                    value={form.firstName}
                    onChange={(value) => update('firstName', value)}
                    error={errors.firstName}
                    autoComplete="given-name"
                  />
                  <Field
                    label="Last name"
                    name="lastName"
                    value={form.lastName}
                    onChange={(value) => update('lastName', value)}
                    error={errors.lastName}
                    autoComplete="family-name"
                  />
                  <Field
                    label="Email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={(value) => update('email', value)}
                    error={errors.email}
                    autoComplete="email"
                    inputMode="email"
                  />
                  <Field
                    label="Phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(value) => update('phone', value)}
                    error={errors.phone}
                    optional
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  <Field
                    label="Company name"
                    name="practiceName"
                    value={form.practiceName}
                    onChange={(value) => update('practiceName', value)}
                    error={errors.practiceName}
                    autoComplete="organization"
                  />
                  <Field
                    label="Website"
                    name="website"
                    type="url"
                    value={form.website}
                    onChange={(value) => update('website', value)}
                    error={errors.website}
                    optional
                    placeholder="https://"
                    autoComplete="url"
                  />
                  <Field
                    label="Country"
                    name="country"
                    value={form.country}
                    onChange={(value) => update('country', value)}
                    error={errors.country}
                    autoComplete="country-name"
                  />
                  <SelectField
                    label="Your role"
                    name="role"
                    value={form.role}
                    onChange={(value) => update('role', value)}
                    options={TRADE_ROLES}
                    error={errors.role}
                    placeholder="Select a role…"
                  />
                  <SelectField
                    label="Annual material spend"
                    name="annualSpend"
                    value={form.annualSpend}
                    onChange={(value) => update('annualSpend', value)}
                    options={SPEND_BANDS}
                    error={errors.annualSpend}
                    placeholder="Select a range…"
                    className="field--wide"
                  />
                  <Field
                    label="Project types"
                    name="projectTypes"
                    value={form.projectTypes}
                    onChange={(value) => update('projectTypes', value)}
                    error={errors.projectTypes}
                    optional
                    placeholder="Residential, industrial, infrastructure…"
                    className="field--wide"
                  />
                  <TextAreaField
                    label="Anything we should know?"
                    name="message"
                    value={form.message}
                    onChange={(value) => update('message', value)}
                    error={errors.message}
                    optional
                    rows={4}
                    placeholder="Current projects, material schedules or questions…"
                    className="field--wide"
                  />
                  <CheckboxField
                    name="acceptTerms"
                    checked={form.acceptTerms}
                    onChange={(checked) => update('acceptTerms', checked)}
                    error={errors.acceptTerms}
                    className="field--wide"
                  >
                    I confirm the details above are correct and agree to be contacted by the Al-Salem Store trade
                    desk about this application.
                  </CheckboxField>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn--oxide" disabled={submitting}>
                    {submitting ? 'Sending application…' : 'Submit application'}
                    {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                  </button>
                  <p className="form-actions__note">Free to join · no obligation · reply within one working day.</p>
                </div>
                {!apiEnabled && (
                  <p className="mode-note">
                    Preview mode — the API isn’t connected, so applications are saved in this browser only.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  )
}
