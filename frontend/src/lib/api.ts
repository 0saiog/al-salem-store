import {
  FREE_FREIGHT_THRESHOLD,
  PRIORITY_FREIGHT_HIGH,
  PRIORITY_FREIGHT_LOW,
  PRODUCT_BY_ID,
  STANDARD_FREIGHT,
  findFinish,
} from '../data/products'
import { makeReference } from './format'

/**
 * When VITE_API_URL is set the storefront talks to the Al-Salem Store backend
 * (see ../backend). When it is empty — for example on a static-only preview —
 * requests are validated, priced and stored in this browser so every flow can
 * still be demonstrated end to end.
 */
export const API_URL = String(import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')
export const apiEnabled = API_URL.length > 0

export type DeliveryMethod = 'standard' | 'priority' | 'collect'
export type PaymentMethod = 'invoice' | 'trade_credit'
export type CustomerType = 'practice' | 'private'

export interface AddressPayload {
  addressLine1: string
  addressLine2: string
  city: string
  region: string
  postalCode: string
  country: string
}

export interface OrderPayload {
  customer: {
    customerType: CustomerType
    firstName: string
    lastName: string
    email: string
    phone: string
    company: string
    vatNumber: string
  }
  shipping: AddressPayload
  project: { name: string; stage: string; notes: string }
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  items: { productId: string; finishId: string; quantity: number }[]
  acceptTerms: boolean
}

export interface OrderItemDto {
  productId: string
  slug: string
  name: string
  finishId: string
  finishName: string
  quantity: number
  unit: string
  unitPrice: number
  lineTotal: number
}

export interface OrderDto {
  reference: string
  status: string
  createdAt: string
  updatedAt: string
  customer: OrderPayload['customer']
  shipping: AddressPayload
  project: { name: string; stage: string; notes: string }
  deliveryMethod: DeliveryMethod
  paymentMethod: PaymentMethod
  items: OrderItemDto[]
  subtotal: number
  freight: number
  total: number
  currency: string
}

export interface SamplePayload {
  contact: { firstName: string; lastName: string; email: string; phone: string; company: string }
  shipping: AddressPayload
  projectNotes: string
  items: { productId: string; finishId: string }[]
}

export interface SampleRequestDto {
  reference: string
  status: string
  createdAt: string
  updatedAt: string
  contact: SamplePayload['contact']
  shipping: AddressPayload
  projectNotes: string
  items: { productId: string; slug: string; name: string; finishId: string; finishName: string }[]
}

export interface TradePayload {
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

export interface TradeApplicationDto {
  reference: string
  status: string
  createdAt: string
  updatedAt: string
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
}

export interface ContactPayload {
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export interface ContactMessageDto {
  reference: string
  status: string
  createdAt: string
  updatedAt: string
  name: string
  email: string
  company: string
  topic: string
  message: string
}

export interface FieldIssue {
  path: string
  message: string
}

export class ApiError extends Error {
  status: number
  code: string
  details: FieldIssue[]

  constructor(message: string, status: number, code: string, details: FieldIssue[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error: unknown): error is ApiError {
  return error instanceof ApiError
}

function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  return 'Something went wrong. Please try again.'
}

// ------------------------------------------------------------------ storage

export const STORAGE = {
  store: 'alsalem:store:v1',
  lastOrder: 'alsalem:last-order:v1',
  localOrders: 'alsalem:local-orders:v1',
  localSamples: 'alsalem:local-samples:v1',
  localTrade: 'alsalem:local-trade:v1',
  localMessages: 'alsalem:local-messages:v1',
  localNewsletter: 'alsalem:local-newsletter:v1',
  adminToken: 'alsalem:admin-token:v1',
} as const

export function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage can be unavailable in private browsing; the session still works in memory.
  }
}

function readSession<T>(key: string, fallback: T): T {
  try {
    const raw = window.sessionStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function writeSession(key: string, value: unknown): void {
  try {
    if (value === null) window.sessionStorage.removeItem(key)
    else window.sessionStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore
  }
}

export function readLastOrder(): OrderDto | null {
  return readSession<OrderDto | null>(STORAGE.lastOrder, null)
}

export function saveLastOrder(order: OrderDto | null): void {
  writeSession(STORAGE.lastOrder, order)
}

// ------------------------------------------------------------------- common

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH'
  body?: unknown
  token?: string
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, token } = options
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  let response: Response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new ApiError(
      'We could not reach the trade desk. Check your connection and try again.',
      0,
      'network_error',
    )
  }

  const text = await response.text()
  let data: unknown = null
  if (text) {
    try {
      data = JSON.parse(text) as unknown
    } catch {
      data = null
    }
  }

  if (!response.ok) {
    const payload = (data ?? {}) as { error?: string; code?: string; details?: FieldIssue[] }
    throw new ApiError(
      payload.error ?? `Request failed (${response.status}). Please try again.`,
      response.status,
      payload.code ?? 'request_failed',
      Array.isArray(payload.details) ? payload.details : [],
    )
  }

  return data as T
}

// -------------------------------------------------------------------- pricing

export function estimateFreight(method: DeliveryMethod, subtotal: number): number {
  const freeStandard = subtotal >= FREE_FREIGHT_THRESHOLD
  if (method === 'collect') return 0
  if (method === 'priority') return freeStandard ? PRIORITY_FREIGHT_HIGH : PRIORITY_FREIGHT_LOW
  return freeStandard ? 0 : STANDARD_FREIGHT
}

function buildLocalOrder(payload: OrderPayload): OrderDto {
  const items: OrderItemDto[] = payload.items.map((input) => {
    const product = PRODUCT_BY_ID.get(input.productId)
    const finish = product ? findFinish(product, input.finishId) : undefined
    if (!product || !finish) {
      throw new ApiError('One of the materials in your order is no longer available.', 400, 'unknown_product')
    }
    return {
      productId: product.id,
      slug: product.slug,
      name: product.name,
      finishId: finish.id,
      finishName: finish.name,
      quantity: input.quantity,
      unit: product.unit,
      unitPrice: product.price,
      lineTotal: product.price * input.quantity,
    }
  })
  const subtotal = items.reduce((sum, item) => sum + item.lineTotal, 0)
  const freight = estimateFreight(payload.deliveryMethod, subtotal)
  const now = new Date().toISOString()
  return {
    reference: makeReference('ALS'),
    status: 'requested',
    createdAt: now,
    updatedAt: now,
    customer: { ...payload.customer, email: payload.customer.email.trim().toLowerCase() },
    shipping: payload.shipping,
    project: payload.project,
    deliveryMethod: payload.deliveryMethod,
    paymentMethod: payload.paymentMethod,
    items,
    subtotal,
    freight,
    total: subtotal + freight,
    currency: 'EGP',
  }
}

// --------------------------------------------------------------------- orders

export async function submitOrder(payload: OrderPayload): Promise<OrderDto> {
  if (apiEnabled) {
    const data = await apiRequest<{ order: OrderDto }>('/api/orders', { method: 'POST', body: payload })
    return data.order
  }
  const order = buildLocalOrder(payload)
  const existing = readJson<OrderDto[]>(STORAGE.localOrders, [])
  writeJson(STORAGE.localOrders, [order, ...existing].slice(0, 50))
  return order
}

export async function lookupOrder(reference: string, email: string): Promise<OrderDto | null> {
  const ref = reference.trim().toUpperCase()
  const mail = email.trim().toLowerCase()
  if (apiEnabled) {
    const data = await apiRequest<{ order: OrderDto }>(
      `/api/orders/${encodeURIComponent(ref)}?email=${encodeURIComponent(mail)}`,
    )
    return data.order
  }
  const orders = readJson<OrderDto[]>(STORAGE.localOrders, [])
  return orders.find((order) => order.reference === ref && order.customer.email.toLowerCase() === mail) ?? null
}

// -------------------------------------------------------------------- samples

function buildLocalSample(payload: SamplePayload): SampleRequestDto {
  const items = payload.items.map((input) => {
    const product = PRODUCT_BY_ID.get(input.productId)
    const finish = product ? findFinish(product, input.finishId) : undefined
    if (!product || !finish) {
      throw new ApiError('One of the selected samples is no longer available.', 400, 'unknown_product')
    }
    return { productId: product.id, slug: product.slug, name: product.name, finishId: finish.id, finishName: finish.name }
  })
  const now = new Date().toISOString()
  return {
    reference: makeReference('SMP'),
    status: 'requested',
    createdAt: now,
    updatedAt: now,
    contact: { ...payload.contact, email: payload.contact.email.trim().toLowerCase() },
    shipping: payload.shipping,
    projectNotes: payload.projectNotes,
    items,
  }
}

export async function submitSampleRequest(payload: SamplePayload): Promise<SampleRequestDto> {
  if (apiEnabled) {
    const data = await apiRequest<{ sampleRequest: SampleRequestDto }>('/api/samples', { method: 'POST', body: payload })
    return data.sampleRequest
  }
  const request = buildLocalSample(payload)
  const existing = readJson<SampleRequestDto[]>(STORAGE.localSamples, [])
  writeJson(STORAGE.localSamples, [request, ...existing].slice(0, 50))
  return request
}

// ---------------------------------------------------------------------- trade

export async function submitTradeApplication(payload: TradePayload): Promise<TradeApplicationDto> {
  if (apiEnabled) {
    const data = await apiRequest<{ application: TradeApplicationDto }>('/api/trade-applications', {
      method: 'POST',
      body: payload,
    })
    return data.application
  }
  const now = new Date().toISOString()
  const application: TradeApplicationDto = {
    reference: makeReference('TRD'),
    status: 'received',
    createdAt: now,
    updatedAt: now,
    firstName: payload.firstName,
    lastName: payload.lastName,
    email: payload.email.trim().toLowerCase(),
    phone: payload.phone,
    practiceName: payload.practiceName,
    website: payload.website,
    country: payload.country,
    role: payload.role,
    annualSpend: payload.annualSpend,
    projectTypes: payload.projectTypes,
    message: payload.message,
  }
  const existing = readJson<TradeApplicationDto[]>(STORAGE.localTrade, [])
  writeJson(STORAGE.localTrade, [application, ...existing].slice(0, 50))
  return application
}

// -------------------------------------------------------------------- contact

export async function submitContactMessage(payload: ContactPayload): Promise<ContactMessageDto> {
  if (apiEnabled) {
    const data = await apiRequest<{ message: ContactMessageDto }>('/api/contact', { method: 'POST', body: payload })
    return data.message
  }
  const now = new Date().toISOString()
  const message: ContactMessageDto = {
    reference: makeReference('MSG'),
    status: 'new',
    createdAt: now,
    updatedAt: now,
    name: payload.name,
    email: payload.email.trim().toLowerCase(),
    company: payload.company,
    topic: payload.topic,
    message: payload.message,
  }
  const existing = readJson<ContactMessageDto[]>(STORAGE.localMessages, [])
  writeJson(STORAGE.localMessages, [message, ...existing].slice(0, 50))
  return message
}

// ----------------------------------------------------------------- newsletter

export async function subscribeNewsletter(email: string): Promise<{ alreadySubscribed: boolean }> {
  const normalized = email.trim().toLowerCase()
  if (apiEnabled) {
    const data = await apiRequest<{ subscribed: boolean; alreadySubscribed: boolean }>('/api/newsletter', {
      method: 'POST',
      body: { email: normalized },
    })
    return { alreadySubscribed: data.alreadySubscribed }
  }
  const existing = readJson<string[]>(STORAGE.localNewsletter, [])
  const alreadySubscribed = existing.includes(normalized)
  if (!alreadySubscribed) writeJson(STORAGE.localNewsletter, [normalized, ...existing].slice(0, 200))
  return { alreadySubscribed }
}

export { errorMessage }
