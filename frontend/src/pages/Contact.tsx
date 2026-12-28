import { ArrowRight, Check, ChevronDown } from 'lucide-react'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  Field,
  FormAlert,
  SelectField,
  TextAreaField,
} from '../components/FormControls'
import { FAQS } from '../data/content'
import {
  apiEnabled,
  errorMessage,
  isApiError,
  submitContactMessage,
  type ContactMessageDto,
} from '../lib/api'
import { usePageTitle } from '../lib/hooks'
import {
  CONTACT_TOPICS,
  emptyContactForm,
  firstError,
  issuesToErrors,
  validateContact,
  type ContactFormState,
  type Errors,
} from '../lib/validation'

export function Contact() {
  usePageTitle('Contact')
  const location = useLocation()
  const [form, setForm] = useState<ContactFormState>(emptyContactForm)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<ContactMessageDto | null>(null)

  useEffect(() => {
    if (!location.hash) return
    const id = location.hash.slice(1)
    const timer = window.setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 120)
    return () => window.clearTimeout(timer)
  }, [location.hash])

  const update = <K extends keyof ContactFormState>(key: K, value: ContactFormState[K]) => {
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
    const nextErrors = validateContact(form)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError(firstError(nextErrors) ?? 'Please check the highlighted fields.')
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const message = await submitContactMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        company: form.company.trim(),
        topic: form.topic || 'General enquiry',
        message: form.message.trim(),
      })
      setResult(message)
    } catch (error) {
      if (isApiError(error) && error.details.length > 0) setErrors(issuesToErrors(error.details))
      setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setResult(null)
    setForm(emptyContactForm)
    setErrors({})
    setFormError('')
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">Contact</p>
            <h1 className="display-xl page-hero__title">
              Talk to the <em>trade desk.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              Questions about a finish, a lead time, an order request or a specification? A person on the trade desk
              reads every message and replies within one working day.
            </p>
            <p className="page-hero__meta">Sunday – Thursday · 09:00 – 17:00 EET · Replies within one working day</p>
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container contact-layout">
          <aside className="contact-info">
            <p className="eyebrow">The trade desk</p>
            <h2 className="display-md">
              Real people, <em>real materials.</em>
            </h2>
            <p className="lead">
              We’re a small team of makers and specifiers in Cairo. If you’re unsure which finish suits your light,
              which adhesive suits your substrate, or how soon a crate can reach site, just ask.
            </p>
            <dl className="contact-details">
              <div>
                <dt>Email</dt>
                <dd>
                  <a href="mailto:trade@strata.supply">trade@strata.supply</a>
                </dd>
              </div>
              <div>
                <dt>Workshop &amp; warehouse</dt>
                <dd>Shaq El-Thoaban, Cairo, Egypt</dd>
              </div>
              <div>
                <dt>Hours</dt>
                <dd>Sunday – Thursday, 09:00 – 17:00 EET</dd>
              </div>
            </dl>
            <ul className="contact-links">
              <li>
                <Link to="/samples">
                  Order a sample box <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link to="/track">
                  Track an order request <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
              <li>
                <Link to="/trade">
                  Apply to the trade program <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
              <li>
                <a href="#faq">
                  Read the ordering FAQ <ArrowRight size={14} aria-hidden="true" />
                </a>
              </li>
            </ul>
          </aside>

          <div className="form-card">
            {result ? (
              <div className="success-panel">
                <span className="success-panel__icon" aria-hidden="true">
                  <Check size={26} strokeWidth={1.8} />
                </span>
                <p className="eyebrow">Message · {result.reference}</p>
                <h3 className="display-sm">Thank you, {result.name}.</h3>
                <p className="lead">
                  Your message about “{result.topic}” is with the trade desk. We’ll reply to {result.email} within one
                  working day.
                </p>
                {!apiEnabled && (
                  <p className="mode-note">
                    Preview mode — the API isn’t connected, so this message has been saved in this browser only.
                  </p>
                )}
                <div className="success-panel__actions">
                  <Link to="/materials" className="btn">
                    Back to the library <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                  <button type="button" className="btn btn--ghost" onClick={reset}>
                    Send another message
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate>
                <div className="form-card__head">
                  <p className="eyebrow">Send a message</p>
                  <h3 className="display-sm">How can we help?</h3>
                </div>
                {formError && <FormAlert>{formError}</FormAlert>}
                <div className="form-grid">
                  <Field
                    label="Name"
                    name="name"
                    value={form.name}
                    onChange={(value) => update('name', value)}
                    error={errors.name}
                    autoComplete="name"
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
                    label="Company or practice"
                    name="company"
                    value={form.company}
                    onChange={(value) => update('company', value)}
                    error={errors.company}
                    optional
                    autoComplete="organization"
                  />
                  <SelectField
                    label="Topic"
                    name="topic"
                    value={form.topic}
                    onChange={(value) => update('topic', value)}
                    options={CONTACT_TOPICS}
                    error={errors.topic}
                    optional
                    placeholder="General enquiry"
                  />
                  <TextAreaField
                    label="Message"
                    name="message"
                    value={form.message}
                    onChange={(value) => update('message', value)}
                    error={errors.message}
                    rows={6}
                    placeholder="Tell us about your project, the material or the order reference…"
                    className="field--wide"
                  />
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn--oxide" disabled={submitting}>
                    {submitting ? 'Sending message…' : 'Send message'}
                    {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                  </button>
                  <p className="form-actions__note">We aim to reply within one working day.</p>
                </div>
                {!apiEnabled && (
                  <p className="mode-note">
                    Preview mode — the API isn’t connected, so messages are saved in this browser only.
                  </p>
                )}
              </form>
            )}
          </div>
        </div>
      </section>

      <section className="section section--sand" id="faq">
        <div className="container faq-layout">
          <div className="faq-layout__intro">
            <p className="eyebrow">Ordering FAQ</p>
            <h2 className="display-md">
              Questions, <em>answered.</em>
            </h2>
            <p className="lead">Ordering, samples, freight and payment — the short version. Anything else, send us a message.</p>
          </div>
          <div className="faq-list">
            {FAQS.map((faq, index) => (
              <details className="faq-item" key={faq.q} open={index === 0}>
                <summary>
                  <span>{faq.q}</span>
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
