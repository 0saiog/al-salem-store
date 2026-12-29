import type { CustomerType, DeliveryMethod, PaymentMethod } from './api'

export type Errors = Record<string, string>

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i
const PHONE_RE = /^[+()\-.\d\s]{6,40}$/
const WEBSITE_RE = /^https?:\/\/[^\s]+\.[^\s]+$/i

export const isEmail = (value: string): boolean => EMAIL_RE.test(value.trim())

function text(errors: Errors, key: string, value: string, label: string, min: number, max: number): void {
  const trimmed = value.trim()
  if (trimmed.length < min) {
    errors[key] = min <= 1 ? `${label} is required.` : `${label} must be at least ${min} characters.`
  } else if (trimmed.length > max) {
    errors[key] = `${label} must be under ${max} characters.`
  }
}

function optionalText(errors: Errors, key: string, value: string, label: string, max: number): void {
  if (value.trim().length > max) errors[key] = `${label} must be under ${max} characters.`
}

function email(errors: Errors, key: string, value: string): void {
  const trimmed = value.trim()
  if (!trimmed) errors[key] = 'Email address is required.'
  else if (!EMAIL_RE.test(trimmed)) errors[key] = 'Enter a valid email address.'
  else if (trimmed.length > 160) errors[key] = 'Email address is too long.'
}

function phone(errors: Errors, key: string, value: string): void {
  const trimmed = value.trim()
  if (trimmed && !PHONE_RE.test(trimmed)) errors[key] = 'Enter a valid phone number, or leave it blank.'
}

function website(errors: Errors, key: string, value: string): void {
  const trimmed = value.trim()
  if (trimmed && !WEBSITE_RE.test(trimmed)) errors[key] = 'Enter a full URL starting with http:// or https://'
}

function address(errors: Errors, shipping: ShippingFields): void {
  text(errors, 'shipping.addressLine1', shipping.addressLine1, 'Address', 3, 160)
  optionalText(errors, 'shipping.addressLine2', shipping.addressLine2, 'Address line 2', 160)
  text(errors, 'shipping.city', shipping.city, 'City', 2, 80)
  optionalText(errors, 'shipping.region', shipping.region, 'Region', 80)
  optionalText(errors, 'shipping.postalCode', shipping.postalCode, 'Postal code', 24)
  text(errors, 'shipping.country', shipping.country, 'Country', 2, 60)
}

export interface ShippingFields {
  addressLine1: string
  addressLine2: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface OrderFormState extends ShippingFields {
  customerType: CustomerType
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  vatNumber: string
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  projectName: string
  projectStage: string
  notes: string
  acceptTerms: boolean
}

export const emptyOrderForm: OrderFormState = {
  customerType: 'practice',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  vatNumber: '',
  deliveryMethod: 'standard',
  paymentMethod: 'invoice',
  addressLine1: '',
  addressLine2: '',
  city: '',
  region: '',
  postalCode: '',
  country: 'Egypt',
  projectName: '',
  projectStage: '',
  notes: '',
  acceptTerms: false,
}

export const ORDER_STAGES = [
  'Feasibility & design',
  'Tender / pricing',
  'Substructure',
  'Superstructure',
  'Finishes & fit-out',
  'Not sure yet',
]

export function validateOrder(form: OrderFormState, itemCount: number): Errors {
  const errors: Errors = {}
  text(errors, 'customer.firstName', form.firstName, 'First name', 1, 80)
  text(errors, 'customer.lastName', form.lastName, 'Last name', 1, 80)
  email(errors, 'customer.email', form.email)
  phone(errors, 'customer.phone', form.phone)
  optionalText(errors, 'customer.company', form.company, 'Company', 120)
  optionalText(errors, 'customer.vatNumber', form.vatNumber, 'VAT number', 40)
  if (form.paymentMethod === 'trade_credit' && form.company.trim() === '') {
    errors['customer.company'] = 'A company name is required for contractor credit.'
  }
  address(errors, form)
  optionalText(errors, 'project.name', form.projectName, 'Project name', 120)
  optionalText(errors, 'project.stage', form.projectStage, 'Project stage', 80)
  optionalText(errors, 'project.notes', form.notes, 'Notes', 2000)
  if (itemCount === 0) errors.items = 'Your order is empty.'
  if (!form.acceptTerms) errors.acceptTerms = 'Please confirm you understand this is an order request.'
  return errors
}

export interface SampleFormState extends ShippingFields {
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  projectNotes: string
  acceptTerms: boolean
}

export const emptySampleForm: SampleFormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  company: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  region: '',
  postalCode: '',
  country: 'Egypt',
  projectNotes: '',
  acceptTerms: false,
}

export function validateSample(form: SampleFormState, samples: { productId: string; finishId: string }[]): Errors {
  const errors: Errors = {}
  text(errors, 'contact.firstName', form.firstName, 'First name', 1, 80)
  text(errors, 'contact.lastName', form.lastName, 'Last name', 1, 80)
  email(errors, 'contact.email', form.email)
  phone(errors, 'contact.phone', form.phone)
  optionalText(errors, 'contact.company', form.company, 'Company', 120)
  address(errors, form)
  optionalText(errors, 'projectNotes', form.projectNotes, 'Project notes', 1500)
  if (samples.length === 0) errors.items = 'Choose at least one grade for your sample box.'
  if (samples.length > 6) errors.items = 'Sample boxes are limited to six grades.'
  if (!form.acceptTerms) errors.acceptTerms = 'Please confirm the delivery details are correct.'
  return errors
}

export interface TradeFormState {
  firstName: string
  lastName: string
  email: string
  phone: string
  practiceName: string
  website: string
  country: string
  role: string
  annualSpend: string
  projectTypes: string
  message: string
  acceptTerms: boolean
}

export const emptyTradeForm: TradeFormState = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  practiceName: '',
  website: '',
  country: 'Egypt',
  role: '',
  annualSpend: '',
  projectTypes: '',
  message: '',
  acceptTerms: false,
}

export const TRADE_ROLES = [
  'Consultant engineer',
  'Architect',
  'Main contractor',
  'Subcontractor',
  'Developer / owner',
  'Procurement officer',
  'Other',
]

export const SPEND_BANDS = [
  'Under EGP 250,000 per year',
  'EGP 250,000 – 750,000 per year',
  'EGP 750,000 – 2 million per year',
  'EGP 2 – 5 million per year',
  'Over EGP 5 million per year',
]

export function validateTrade(form: TradeFormState): Errors {
  const errors: Errors = {}
  text(errors, 'firstName', form.firstName, 'First name', 1, 80)
  text(errors, 'lastName', form.lastName, 'Last name', 1, 80)
  email(errors, 'email', form.email)
  phone(errors, 'phone', form.phone)
  text(errors, 'practiceName', form.practiceName, 'Company name', 2, 140)
  website(errors, 'website', form.website)
  text(errors, 'country', form.country, 'Country', 2, 60)
  text(errors, 'role', form.role, 'Role', 2, 80)
  text(errors, 'annualSpend', form.annualSpend, 'Annual material spend', 1, 40)
  optionalText(errors, 'projectTypes', form.projectTypes, 'Project types', 1000)
  optionalText(errors, 'message', form.message, 'Message', 2000)
  if (!form.acceptTerms) errors.acceptTerms = 'Please accept the terms to continue.'
  return errors
}

export interface ContactFormState {
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export const emptyContactForm: ContactFormState = {
  name: '',
  email: '',
  company: '',
  topic: '',
  message: '',
}

export const CONTACT_TOPICS = [
  'General enquiry',
  'Order or proforma invoice',
  'Stock & availability',
  'Contractor account',
  'Technical & specification',
  'Delivery & logistics',
]

export function validateContact(form: ContactFormState): Errors {
  const errors: Errors = {}
  text(errors, 'name', form.name, 'Name', 1, 100)
  email(errors, 'email', form.email)
  optionalText(errors, 'company', form.company, 'Company', 120)
  optionalText(errors, 'topic', form.topic, 'Topic', 80)
  text(errors, 'message', form.message, 'Message', 10, 4000)
  return errors
}

/** Convert API field issues such as "customer.email" into the form's error map. */
export function issuesToErrors(issues: { path: string; message: string }[]): Errors {
  const errors: Errors = {}
  for (const issue of issues) {
    if (!(issue.path in errors)) errors[issue.path] = issue.message
  }
  return errors
}

export function firstError(errors: Errors): string | undefined {
  return Object.values(errors)[0]
}
