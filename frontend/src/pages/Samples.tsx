import { ArrowRight, Check, ChevronDown, Plus, X } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { CheckboxField, Field, FormAlert, TextAreaField } from '../components/FormControls'
import { useStore } from '../context/StoreContext'
import { MAX_SAMPLES, PRODUCT_BY_ID, PRODUCTS, findFinish, type Product } from '../data/products'
import {
  apiEnabled,
  errorMessage,
  isApiError,
  submitSampleRequest,
  type SampleRequestDto,
} from '../lib/api'
import { asset, cx } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import {
  emptySampleForm,
  firstError,
  issuesToErrors,
  validateSample,
  type Errors,
  type SampleFormState,
} from '../lib/validation'

function initialChoices(): Record<string, string> {
  const choices: Record<string, string> = {}
  for (const product of PRODUCTS) choices[product.id] = product.finishes[0].id
  return choices
}

export function Samples() {
  usePageTitle('Sample box')
  const { sampleLines, sampleCount, sampleFull, addSample, removeSample, clearSamples, hasSample, toast } = useStore()
  const [choices, setChoices] = useState<Record<string, string>>(initialChoices)
  const [form, setForm] = useState<SampleFormState>(emptySampleForm)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<SampleRequestDto | null>(null)
  const formRef = useRef<HTMLDivElement>(null)

  const update = <K extends keyof SampleFormState>(key: K, value: SampleFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    if (errors[key]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[key]
        return next
      })
    }
  }

  const handleAdd = (product: Product) => {
    const finishId = choices[product.id] ?? product.finishes[0].id
    const finish = findFinish(product, finishId) ?? product.finishes[0]
    const outcome = addSample(product.id, finish.id)
    if (outcome === 'added') toast(`${product.name} — ${finish.name} added to your sample box.`)
    else if (outcome === 'exists') toast('That option is already in your sample box.')
    else if (outcome === 'full') toast('Your sample box is full (six samples). Remove one to add another.')
  }

  const goToDelivery = () => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    window.setTimeout(() => {
      document.getElementById('field-contact-firstName')?.focus({ preventScroll: true })
    }, 450)
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const nextErrors = validateSample(form, sampleLines)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError(firstError(nextErrors) ?? 'Please check the highlighted fields.')
      return
    }
    setErrors({})
    setSubmitting(true)
    try {
      const request = await submitSampleRequest({
        contact: {
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          company: form.company.trim(),
        },
        shipping: {
          addressLine1: form.addressLine1.trim(),
          addressLine2: form.addressLine2.trim(),
          city: form.city.trim(),
          region: form.region.trim(),
          postalCode: form.postalCode.trim(),
          country: form.country.trim(),
        },
        projectNotes: form.projectNotes.trim(),
        items: sampleLines.map((line) => ({ productId: line.productId, finishId: line.finishId })),
      })
      setResult(request)
      clearSamples()
      window.scrollTo(0, 0)
    } catch (error) {
      if (isApiError(error) && error.details.length > 0) setErrors(issuesToErrors(error.details))
      setFormError(errorMessage(error))
    } finally {
      setSubmitting(false)
    }
  }

  const startAnother = () => {
    setResult(null)
    setForm(emptySampleForm)
    setErrors({})
    setFormError('')
    window.scrollTo(0, 0)
  }

  if (result) {
    return (
      <section className="section">
        <div className="container container--narrow">
          <div className="form-card success-panel">
            <span className="success-panel__icon" aria-hidden="true">
              <Check size={26} strokeWidth={1.8} />
            </span>
            <p className="eyebrow">Sample box · {result.reference}</p>
            <h1 className="display-md">Your sample request is in.</h1>
            <p className="lead">
              Thank you, {result.contact.firstName}. We’ll prepare {result.items.length}{' '}
              {result.items.length === 1 ? 'sample' : 'samples'} for {result.contact.company || 'you'} and confirm
              dispatch to {result.shipping.city}, {result.shipping.country} within two working days.
            </p>

            <ul className="success-items">
              {result.items.map((item) => {
                const product = PRODUCT_BY_ID.get(item.productId)
                return (
                  <li key={`${item.productId}:${item.finishId}`}>
                    {product && <img src={asset(product.image)} alt="" width={56} height={70} />}
                    <div>
                      <strong>{item.name}</strong>
                      <span>{item.finishName}</span>
                    </div>
                  </li>
                )
              })}
            </ul>

            <dl className="success-details">
              <div>
                <dt>Reference</dt>
                <dd>{result.reference}</dd>
              </div>
              <div>
                <dt>Deliver to</dt>
                <dd>
                  {[
                    `${result.contact.firstName} ${result.contact.lastName} · ${result.shipping.addressLine1}`,
                    result.shipping.addressLine2,
                    result.shipping.city,
                    result.shipping.postalCode,
                    result.shipping.country,
                  ]
                    .filter(Boolean)
                    .join(', ')}
                </dd>
              </div>
              <div>
                <dt>Dispatch</dt>
                <dd>Within two working days · complimentary</dd>
              </div>
            </dl>

            {!apiEnabled && (
              <p className="mode-note">
                Preview mode — the API isn’t connected, so this sample request has been saved in this browser only and
                has not been sent to the trade desk.
              </p>
            )}

            <div className="success-panel__actions">
              <Link to="/materials" className="btn">
                Back to the catalogue <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <button type="button" className="btn btn--ghost" onClick={startAnother}>
                Build another box
              </button>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <>
      <section className="page-hero">
        <div className="container page-hero__grid">
          <div>
            <p className="eyebrow">Samples</p>
            <h1 className="display-xl page-hero__title">
              The sample <em>box.</em>
            </h1>
          </div>
          <div className="page-hero__aside">
            <p className="lead">
              Compare up to six materials in your own hand and in your own light. Samples are prepared at our Shaq
              El-Thoaban yard and dispatched within two working days — complimentary, wherever you are building in
              Egypt.
            </p>
            <p className="page-hero__meta">Up to 6 samples · Complimentary · Dispatched in 2 working days</p>
          </div>
        </div>
      </section>

      <section className="section section--flush-top">
        <div className="container samples-layout">
          <div className="samples-main">
            <div className="step">
              <div className="step__head">
                <span className="step__index">01</span>
                <div>
                  <h2 className="display-sm">Choose your samples</h2>
                  <p>Pick the grade or size for each material, then add it to your box. You can add more than one option of the same material.</p>
                </div>
              </div>

              <ul className="sample-picks">
                {PRODUCTS.map((product) => {
                  const choice = choices[product.id] ?? product.finishes[0].id
                  const inBox = hasSample(product.id, choice)
                  const blocked = sampleFull && !inBox
                  return (
                    <li className="sample-pick" key={product.id}>
                      <Link to={`/materials/${product.slug}`} className="sample-pick__thumb" aria-label={product.name}>
                        <img
                          src={asset(product.image)}
                          alt=""
                          loading="lazy"
                          width={100}
                          height={125}
                          style={product.imagePosition ? { objectPosition: product.imagePosition } : undefined}
                        />
                      </Link>
                      <div className="sample-pick__body">
                        <p className="sample-pick__meta">{product.category}</p>
                        <h3>
                          <Link to={`/materials/${product.slug}`}>{product.name}</Link>
                        </h3>
                        <div className="sample-pick__controls">
                          <div className="select-wrap select-wrap--sm">
                            <select
                              aria-label={`Option for ${product.name}`}
                              value={choice}
                              onChange={(event) =>
                                setChoices((previous) => ({ ...previous, [product.id]: event.target.value }))
                              }
                            >
                              {product.finishes.map((finish) => (
                                <option key={finish.id} value={finish.id}>
                                  {finish.name}
                                </option>
                              ))}
                            </select>
                            <ChevronDown size={14} className="select-wrap__icon" aria-hidden="true" />
                          </div>
                          <button
                            type="button"
                            className={cx('btn btn--sm', inBox ? 'btn--selected' : 'btn--dark')}
                            onClick={() => handleAdd(product)}
                            disabled={inBox || blocked}
                          >
                            {inBox ? (
                              <>
                                <Check size={14} aria-hidden="true" /> In box
                              </>
                            ) : (
                              <>
                                <Plus size={14} aria-hidden="true" /> Add
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </li>
                  )
                })}
              </ul>
            </div>

            <div className="step" ref={formRef}>
              <div className="step__head">
                <span className="step__index">02</span>
                <div>
                  <h2 className="display-sm">Where shall we send it?</h2>
                  <p>Sample packs travel by courier across Egypt. Tell us a little about the site so we can pick the right pieces.</p>
                </div>
              </div>

              <form className="form-card" onSubmit={handleSubmit} noValidate>
                {formError && <FormAlert>{formError}</FormAlert>}
                <div className="form-grid">
                  <Field
                    label="First name"
                    name="contact.firstName"
                    value={form.firstName}
                    onChange={(value) => update('firstName', value)}
                    error={errors['contact.firstName']}
                    autoComplete="given-name"
                  />
                  <Field
                    label="Last name"
                    name="contact.lastName"
                    value={form.lastName}
                    onChange={(value) => update('lastName', value)}
                    error={errors['contact.lastName']}
                    autoComplete="family-name"
                  />
                  <Field
                    label="Email"
                    name="contact.email"
                    type="email"
                    value={form.email}
                    onChange={(value) => update('email', value)}
                    error={errors['contact.email']}
                    autoComplete="email"
                    inputMode="email"
                  />
                  <Field
                    label="Phone"
                    name="contact.phone"
                    type="tel"
                    value={form.phone}
                    onChange={(value) => update('phone', value)}
                    error={errors['contact.phone']}
                    optional
                    autoComplete="tel"
                    inputMode="tel"
                  />
                  <Field
                    label="Company"
                    name="contact.company"
                    value={form.company}
                    onChange={(value) => update('company', value)}
                    error={errors['contact.company']}
                    optional
                    autoComplete="organization"
                    className="field--wide"
                  />
                  <Field
                    label="Address"
                    name="shipping.addressLine1"
                    value={form.addressLine1}
                    onChange={(value) => update('addressLine1', value)}
                    error={errors['shipping.addressLine1']}
                    autoComplete="address-line1"
                    placeholder="Street, building, district"
                    className="field--wide"
                  />
                  <Field
                    label="Address line 2"
                    name="shipping.addressLine2"
                    value={form.addressLine2}
                    onChange={(value) => update('addressLine2', value)}
                    error={errors['shipping.addressLine2']}
                    optional
                    autoComplete="address-line2"
                    className="field--wide"
                  />
                  <Field
                    label="City"
                    name="shipping.city"
                    value={form.city}
                    onChange={(value) => update('city', value)}
                    error={errors['shipping.city']}
                    autoComplete="address-level2"
                  />
                  <Field
                    label="Region / governorate"
                    name="shipping.region"
                    value={form.region}
                    onChange={(value) => update('region', value)}
                    error={errors['shipping.region']}
                    optional
                    autoComplete="address-level1"
                  />
                  <Field
                    label="Postal code"
                    name="shipping.postalCode"
                    value={form.postalCode}
                    onChange={(value) => update('postalCode', value)}
                    error={errors['shipping.postalCode']}
                    optional
                    autoComplete="postal-code"
                  />
                  <Field
                    label="Country"
                    name="shipping.country"
                    value={form.country}
                    onChange={(value) => update('country', value)}
                    error={errors['shipping.country']}
                    autoComplete="country-name"
                  />
                  <TextAreaField
                    label="Project notes"
                    name="projectNotes"
                    value={form.projectNotes}
                    onChange={(value) => update('projectNotes', value)}
                    error={errors.projectNotes}
                    optional
                    rows={4}
                    placeholder="Where will the material be used? What is the programme? Any delivery limits?"
                    className="field--wide"
                  />
                  <CheckboxField
                    name="acceptTerms"
                    checked={form.acceptTerms}
                    onChange={(checked) => update('acceptTerms', checked)}
                    error={errors.acceptTerms}
                    className="field--wide"
                  >
                    The delivery details above are correct, and I understand samples are complimentary and limited to
                    six samples per box.
                  </CheckboxField>
                </div>
                <div className="form-actions">
                  <button type="submit" className="btn btn--oxide" disabled={submitting || sampleCount === 0}>
                    {submitting ? 'Sending request…' : 'Request sample box'}
                    {!submitting && <ArrowRight size={16} aria-hidden="true" />}
                  </button>
                  <p className="form-actions__note">
                    {sampleCount === 0
                      ? 'Add at least one sample above to request your box.'
                      : 'Complimentary · no payment needed · we reply only if something is unclear.'}
                  </p>
                </div>
                {!apiEnabled && (
                  <p className="mode-note">
                    Preview mode — the API isn’t connected, so sample requests are saved in this browser only.
                  </p>
                )}
              </form>
            </div>
          </div>

          <aside className="samples-aside" aria-label="Your sample box">
            <div className="sample-box">
              <div className="sample-box__head">
                <p className="eyebrow">Your sample box</p>
                <span className="sample-box__count">
                  {sampleCount} / {MAX_SAMPLES}
                </span>
              </div>
              <div className="sample-dots" aria-hidden="true">
                {Array.from({ length: MAX_SAMPLES }, (_, index) => (
                  <span key={index} className={cx('sample-dots__dot', index < sampleCount && 'is-filled')} />
                ))}
              </div>

              {sampleLines.length === 0 ? (
                <p className="sample-box__empty">
                  Empty for now. Add samples from the catalogue and they’ll appear here, ready to request.
                </p>
              ) : (
                <ul className="sample-box__list">
                  {sampleLines.map((line) => {
                    const product = PRODUCT_BY_ID.get(line.productId)
                    const finish = product ? findFinish(product, line.finishId) : undefined
                    if (!product || !finish) return null
                    return (
                      <li key={`${line.productId}:${line.finishId}`}>
                        <img src={asset(product.image)} alt="" width={48} height={60} />
                        <div>
                          <strong>{product.name}</strong>
                          <span>
                            <span className="swatch swatch--sm" style={{ background: finish.swatch }} aria-hidden="true" />
                            {finish.name}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSample(line.productId, line.finishId)}
                          aria-label={`Remove ${product.name} (${finish.name}) from sample box`}
                        >
                          <X size={15} aria-hidden="true" />
                        </button>
                      </li>
                    )
                  })}
                </ul>
              )}

              <p className="sample-box__note">
                Complimentary · prepared at our Shaq El-Thoaban yard · dispatched within two working days.
              </p>
              <button type="button" className="btn btn--full" onClick={goToDelivery} disabled={sampleLines.length === 0}>
                Continue to delivery details <ArrowRight size={15} aria-hidden="true" />
              </button>
              {sampleLines.length > 0 && (
                <button
                  type="button"
                  className="btn btn--text"
                  onClick={() => {
                    clearSamples()
                    toast('Sample box cleared.')
                  }}
                >
                  Clear box
                </button>
              )}
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
