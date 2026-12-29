import { ArrowRight, Check, Trash2 } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  CheckboxField,
  Field,
  FormAlert,
  SelectField,
  TextAreaField,
} from '../components/FormControls'
import { QuantityStepper } from '../components/QuantityStepper'
import { useStore } from '../context/StoreContext'
import { FREE_FREIGHT_THRESHOLD } from '../data/products'
import {
  apiEnabled,
  errorMessage,
  estimateFreight,
  isApiError,
  saveLastOrder,
  submitOrder,
  type CustomerType,
  type DeliveryMethod,
  type OrderPayload,
  type PaymentMethod,
} from '../lib/api'
import { asset, cx, deliveryLabel, money } from '../lib/format'
import { usePageTitle } from '../lib/hooks'
import {
  ORDER_STAGES,
  emptyOrderForm,
  firstError,
  issuesToErrors,
  validateOrder,
  type Errors,
  type OrderFormState,
} from '../lib/validation'

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; text: string; tag: string }[] = [
  {
    value: 'invoice',
    label: 'Proforma invoice — bank transfer',
    text: 'We email a proforma invoice with our bank details. Dispatch or production begins once payment clears.',
    tag: 'Most orders',
  },
  {
    value: 'trade_credit',
    label: 'Contractor credit — Net 30',
    text: 'For approved contractor accounts. Our desk confirms your account before dispatch is released.',
    tag: 'Approved accounts',
  },
]

export function Checkout() {
  usePageTitle('Order request')
  const navigate = useNavigate()
  const { orderDetails, subtotal, setQuantity, removeFromOrder, clearOrder } = useStore()
  const [form, setForm] = useState<OrderFormState>(emptyOrderForm)
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const formRef = useRef<HTMLFormElement>(null)

  const update = <K extends keyof OrderFormState>(key: K, value: OrderFormState[K]) => {
    setForm((previous) => ({ ...previous, [key]: value }))
    if (errors[key]) {
      setErrors((previous) => {
        const next = { ...previous }
        delete next[key]
        return next
      })
    }
  }

  const freight = estimateFreight(form.deliveryMethod, subtotal)
  const total = subtotal + freight

  const deliveryOptions: { value: DeliveryMethod; label: string; text: string; price: number }[] = [
    {
      value: 'standard',
      label: 'Standard delivery',
      text: '3–5 working days after confirmation, across Greater Cairo, the Delta and Alexandria.',
      price: estimateFreight('standard', subtotal),
    },
    {
      value: 'priority',
      label: 'Priority scheduled delivery',
      text: '1–2 working days after confirmation, on the next available vehicle and booked to your pour or erection slot.',
      price: estimateFreight('priority', subtotal),
    },
    {
      value: 'collect',
      label: 'Collect from Shaq El-Thoaban yard',
      text: 'By appointment from our yard in Shaq El-Thoaban, Cairo. Bring your order reference and a suitable vehicle.',
      price: 0,
    },
  ]

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setFormError('')
    const nextErrors = validateOrder(form, orderDetails.length)
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      setFormError(firstError(nextErrors) ?? 'Please check the highlighted fields.')
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      return
    }
    setErrors({})
    setSubmitting(true)
    const payload: OrderPayload = {
      customer: {
        customerType: form.customerType,
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        company: form.company.trim(),
        vatNumber: form.vatNumber.trim(),
      },
      shipping: {
        addressLine1: form.addressLine1.trim(),
        addressLine2: form.addressLine2.trim(),
        city: form.city.trim(),
        region: form.region.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim(),
      },
      project: {
        name: form.projectName.trim(),
        stage: form.projectStage.trim(),
        notes: form.notes.trim(),
      },
      deliveryMethod: form.deliveryMethod,
      paymentMethod: form.paymentMethod,
      items: orderDetails.map((line) => ({
        productId: line.productId,
        finishId: line.finishId,
        quantity: line.quantity,
      })),
      acceptTerms: true,
    }
    try {
      const order = await submitOrder(payload)
      saveLastOrder(order)
      clearOrder()
      navigate('/checkout/confirmation', { state: { order } })
    } catch (error) {
      if (isApiError(error) && error.details.length > 0) setErrors(issuesToErrors(error.details))
      setFormError(errorMessage(error))
      formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } finally {
      setSubmitting(false)
    }
  }

  if (orderDetails.length === 0) {
    return (
      <section className="checkout-page">
        <div className="container">
          <div className="empty-state empty-state--card">
            <p className="eyebrow">Order request</p>
            <h1 className="display-md">
              Your order is <em>empty.</em>
            </h1>
            <p>
              Add materials in the grade or size you need and they’ll be waiting here. Every line is priced from the
              list, and nothing is charged online.
            </p>
            <div className="empty-state__actions">
              <Link to="/materials" className="btn">
                Explore the catalogue <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <Link to="/samples" className="btn btn--ghost">
                Request samples instead
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="checkout-page">
      <div className="container">
        <header className="checkout-head">
          <div>
            <p className="eyebrow">Order request</p>
            <h1 className="display-lg">
              Review your <em>order.</em>
            </h1>
          </div>
          <p className="checkout-head__lead">
            This is a request, not a payment. We check stock and delivery slots, then send a proforma invoice within
            one working day. No card details are taken on this site.
          </p>
        </header>

        <form className="checkout-layout" onSubmit={handleSubmit} noValidate ref={formRef}>
          <div className="checkout-main">
            {formError && <FormAlert>{formError}</FormAlert>}

            <section className="form-section">
              <div className="form-section__head">
                <span className="step__index">01</span>
                <h2 className="display-sm">Who is ordering?</h2>
              </div>
              <div className="type-toggle" role="group" aria-label="Customer type">
                {(['practice', 'private'] as CustomerType[]).map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={cx('type-toggle__option', form.customerType === type && 'is-active')}
                    aria-pressed={form.customerType === type}
                    onClick={() => update('customerType', type)}
                  >
                    {type === 'practice' ? 'Contractor / company' : 'Private client'}
                  </button>
                ))}
              </div>
              <div className="form-grid">
                <Field
                  label="First name"
                  name="customer.firstName"
                  value={form.firstName}
                  onChange={(value) => update('firstName', value)}
                  error={errors['customer.firstName']}
                  autoComplete="given-name"
                />
                <Field
                  label="Last name"
                  name="customer.lastName"
                  value={form.lastName}
                  onChange={(value) => update('lastName', value)}
                  error={errors['customer.lastName']}
                  autoComplete="family-name"
                />
                <Field
                  label="Email"
                  name="customer.email"
                  type="email"
                  value={form.email}
                  onChange={(value) => update('email', value)}
                  error={errors['customer.email']}
                  autoComplete="email"
                  inputMode="email"
                  hint="Your proforma invoice and order updates go here."
                />
                <Field
                  label="Phone"
                  name="customer.phone"
                  type="tel"
                  value={form.phone}
                  onChange={(value) => update('phone', value)}
                  error={errors['customer.phone']}
                  optional
                  autoComplete="tel"
                  inputMode="tel"
                />
                <Field
                  label="Company name"
                  name="customer.company"
                  value={form.company}
                  onChange={(value) => update('company', value)}
                  error={errors['customer.company']}
                  optional={form.paymentMethod !== 'trade_credit'}
                  autoComplete="organization"
                />
                <Field
                  label="VAT number"
                  name="customer.vatNumber"
                  value={form.vatNumber}
                  onChange={(value) => update('vatNumber', value)}
                  error={errors['customer.vatNumber']}
                  optional
                  placeholder="Tax registration number, if registered"
                />
              </div>
            </section>

            <section className="form-section">
              <div className="form-section__head">
                <span className="step__index">02</span>
                <h2 className="display-sm">Where should it go?</h2>
              </div>
              <div className="form-grid">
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
              </div>
            </section>

            <section className="form-section">
              <div className="form-section__head">
                <span className="step__index">03</span>
                <h2 className="display-sm">How would you like it delivered?</h2>
              </div>
              <div className="choice-grid">
                {deliveryOptions.map((option) => (
                  <label
                    key={option.value}
                    className={cx('choice-card', form.deliveryMethod === option.value && 'is-active')}
                  >
                    <input
                      type="radio"
                      name="deliveryMethod"
                      value={option.value}
                      checked={form.deliveryMethod === option.value}
                      onChange={() => update('deliveryMethod', option.value)}
                    />
                    <span className="choice-card__dot" aria-hidden="true" />
                    <span className="choice-card__body">
                      <strong>{option.label}</strong>
                      <span>{option.text}</span>
                    </span>
                    <span className="choice-card__price">
                      {option.price === 0 ? 'Complimentary' : money(option.price)}
                    </span>
                  </label>
                ))}
              </div>
              <p className="form-section__note">
                Standard delivery is complimentary on orders over {money(FREE_FREIGHT_THRESHOLD)}. Delivery shown is
                an estimate; the final figure — including surcharges for Upper Egypt, Sinai or remote sites — is
                confirmed with your proforma invoice.
              </p>
            </section>

            <section className="form-section">
              <div className="form-section__head">
                <span className="step__index">04</span>
                <h2 className="display-sm">How will you pay?</h2>
              </div>
              <div className="choice-grid">
                {PAYMENT_OPTIONS.map((option) => (
                  <label
                    key={option.value}
                    className={cx('choice-card', form.paymentMethod === option.value && 'is-active')}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={form.paymentMethod === option.value}
                      onChange={() => update('paymentMethod', option.value)}
                    />
                    <span className="choice-card__dot" aria-hidden="true" />
                    <span className="choice-card__body">
                      <strong>{option.label}</strong>
                      <span>{option.text}</span>
                    </span>
                    <span className="choice-card__tag">{option.tag}</span>
                  </label>
                ))}
              </div>
              {form.paymentMethod === 'trade_credit' && (
                <p className="form-section__note">
                  Contractor credit requires an approved account and a company name. If you’re not yet approved,
                  choose proforma invoice or <Link to="/trade">apply for a contractor account</Link>.
                </p>
              )}
            </section>

            <section className="form-section">
              <div className="form-section__head">
                <span className="step__index">05</span>
                <h2 className="display-sm">Project details</h2>
              </div>
              <div className="form-grid">
                <Field
                  label="Project name"
                  name="project.name"
                  value={form.projectName}
                  onChange={(value) => update('projectName', value)}
                  error={errors['project.name']}
                  optional
                  placeholder="e.g. Maadi Residence"
                />
                <SelectField
                  label="Project stage"
                  name="project.stage"
                  value={form.projectStage}
                  onChange={(value) => update('projectStage', value)}
                  options={ORDER_STAGES}
                  error={errors['project.stage']}
                  optional
                  placeholder="Select a stage…"
                />
                <TextAreaField
                  label="Notes for the trade desk"
                  name="project.notes"
                  value={form.notes}
                  onChange={(value) => update('notes', value)}
                  error={errors['project.notes']}
                  optional
                  rows={4}
                  placeholder="Delivery access, pour dates, required test certificates, cutting or bending schedules…"
                  className="field--wide"
                />
                <CheckboxField
                  name="acceptTerms"
                  checked={form.acceptTerms}
                  onChange={(checked) => update('acceptTerms', checked)}
                  error={errors.acceptTerms}
                  className="field--wide"
                >
                  I understand this is an order request. Al-Salem Store will confirm stock, lead time and delivery
                  before any payment is due, and final totals, VAT and delivery charges may be adjusted on the
                  proforma invoice.
                </CheckboxField>
              </div>
            </section>
          </div>

          <aside className="order-summary" aria-label="Order summary">
            <div className="order-summary__head">
              <p className="eyebrow">Your order</p>
              <span>
                {orderDetails.length} {orderDetails.length === 1 ? 'line' : 'lines'}
              </span>
            </div>

            <ul className="order-summary__lines">
              {orderDetails.map((line) => (
                <li className="summary-line" key={`${line.productId}:${line.finishId}`}>
                  <Link to={`/materials/${line.product.slug}`} className="summary-line__thumb">
                    <img
                      src={asset(line.product.image)}
                      alt=""
                      width={64}
                      height={80}
                      style={line.product.imagePosition ? { objectPosition: line.product.imagePosition } : undefined}
                    />
                  </Link>
                  <div className="summary-line__main">
                    <div className="summary-line__top">
                      <div>
                        <h3>
                          <Link to={`/materials/${line.product.slug}`}>{line.product.name}</Link>
                        </h3>
                        <p>
                          {line.finish.name} · {money(line.product.price)} / {line.product.unit}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="drawer-line__remove"
                        onClick={() => removeFromOrder(line.productId, line.finishId)}
                        aria-label={`Remove ${line.product.name} (${line.finish.name}) from order`}
                      >
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="summary-line__bottom">
                      <QuantityStepper
                        compact
                        value={line.quantity}
                        min={line.product.minQty}
                        onChange={(value) => setQuantity(line.productId, line.finishId, value)}
                        label={`${line.product.name} quantity in ${line.product.unit}`}
                      />
                      <span className="summary-line__total">{money(line.lineTotal)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <dl className="order-summary__totals">
              <div>
                <dt>Subtotal</dt>
                <dd>{money(subtotal)}</dd>
              </div>
              <div>
                <dt>
                  Estimated freight <span>{deliveryLabel(form.deliveryMethod)}</span>
                </dt>
                <dd>{freight === 0 ? 'Complimentary' : money(freight)}</dd>
              </div>
              <div className="order-summary__total">
                <dt>Estimated total</dt>
                <dd>{money(total)}</dd>
              </div>
            </dl>
            <p className="order-summary__note">
              Prices in EGP, exclusive of VAT. Delivery is an estimate — final delivery, VAT and lead times are
              confirmed on your proforma invoice.
            </p>
            {errors.items && (
              <p className="field__error" role="alert">
                {errors.items}
              </p>
            )}
            <button type="submit" className="btn btn--oxide btn--full" disabled={submitting}>
              {submitting ? 'Sending request…' : 'Send order request'}
              {!submitting && <ArrowRight size={16} aria-hidden="true" />}
            </button>
            <ul className="order-summary__assurances">
              <li>
                <Check size={14} aria-hidden="true" /> No payment taken online
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Proforma invoice within one working day
              </li>
              <li>
                <Check size={14} aria-hidden="true" /> Freight confirmed before payment
              </li>
            </ul>
            {!apiEnabled && (
              <p className="mode-note">
                Preview mode — the API isn’t connected, so this request will be saved in this browser only.
              </p>
            )}
          </aside>
        </form>
      </div>
    </section>
  )
}
