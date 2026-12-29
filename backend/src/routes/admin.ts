import bcrypt from 'bcryptjs'
import { Router, type RequestHandler } from 'express'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import type { AppConfig } from '../config.js'
import type { Notifier } from '../notify.js'
import type { DataStore } from '../store.js'
import {
  MESSAGE_STATUSES,
  ORDER_STATUSES,
  SAMPLE_STATUSES,
  TRADE_STATUSES,
  type OrderDto,
} from '../types.js'
import { HttpError, parseCsvParam, parsePagination, toCsv } from '../utils.js'
import { validate } from '../validation.js'

const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').max(160),
  password: z.string().min(1, 'Password is required').max(200),
})

function makeRequireAdmin(config: AppConfig): RequestHandler {
  return (req, _res, next) => {
    const header = req.headers.authorization ?? ''
    if (!header.startsWith('Bearer ')) {
      next(new HttpError(401, 'Please sign in to continue.', 'unauthorized'))
      return
    }
    const token = header.slice('Bearer '.length).trim()
    try {
      const payload = jwt.verify(token, config.jwtSecret, {
        issuer: 'alsalem-api',
        audience: 'alsalem-admin',
      })
      if (
        typeof payload !== 'object' ||
        payload.role !== 'admin' ||
        String(payload.email).toLowerCase() !== config.adminEmail
      ) {
        throw new Error('Unexpected token claims')
      }
      next()
    } catch {
      next(new HttpError(401, 'Your session has expired. Sign in again.', 'unauthorized'))
    }
  }
}

function parseStatusFilter<T extends readonly [string, ...string[]]>(
  value: unknown,
  allowed: T,
  label: string,
): T[number] | undefined {
  const raw = parseCsvParam(value)
  if (!raw) return undefined
  if (!(allowed as readonly string[]).includes(raw)) {
    throw new HttpError(400, `Unknown ${label} status.`, 'invalid_status')
  }
  return raw as T[number]
}

function csvAddress(address: {
  addressLine1: string
  addressLine2: string
  city: string
  region: string
  postalCode: string
  country: string
}): string {
  return [address.addressLine1, address.addressLine2, address.city, address.region, address.postalCode, address.country]
    .filter(Boolean)
    .join(', ')
}

function sendCsv(
  res: Parameters<RequestHandler>[1],
  filename: string,
  columns: string[],
  rows: Record<string, unknown>[],
): void {
  res.setHeader('Content-Type', 'text/csv; charset=utf-8')
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  res.send(toCsv(columns, rows))
}

function orderExportRows(orders: OrderDto[]): Record<string, unknown>[] {
  return orders.flatMap((order) =>
    order.items.map((item) => ({
      reference: order.reference,
      status: order.status,
      createdAt: order.createdAt,
      customerType: order.customer.customerType,
      firstName: order.customer.firstName,
      lastName: order.customer.lastName,
      email: order.customer.email,
      phone: order.customer.phone,
      company: order.customer.company,
      vatNumber: order.customer.vatNumber,
      shippingAddress: csvAddress(order.shipping),
      projectName: order.project.name,
      projectStage: order.project.stage,
      notes: order.project.notes,
      deliveryMethod: order.deliveryMethod,
      paymentMethod: order.paymentMethod,
      productId: item.productId,
      productSlug: item.slug,
      productName: item.name,
      finishId: item.finishId,
      finishName: item.finishName,
      quantity: item.quantity,
      unit: item.unit,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      subtotal: order.subtotal,
      freight: order.freight,
      total: order.total,
      currency: order.currency,
    })),
  )
}

export function createAdminRouter(
  store: DataStore,
  config: AppConfig,
  _notifier: Notifier,
  loginLimiter: RequestHandler,
): Router {
  const router = Router()

  router.post('/login', loginLimiter, async (req, res) => {
    const input = validate(loginSchema, req.body)
    const emailMatches = input.email.toLowerCase() === config.adminEmail
    const passwordMatches = await bcrypt.compare(input.password, config.adminPasswordHash)
    if (!emailMatches || !passwordMatches) {
      throw new HttpError(401, 'Email or password is incorrect.', 'invalid_credentials')
    }
    const token = jwt.sign({ role: 'admin', email: config.adminEmail }, config.jwtSecret, {
      expiresIn: config.jwtExpiresInSeconds,
      issuer: 'alsalem-api',
      audience: 'alsalem-admin',
    })
    res.json({
      token,
      expiresIn: config.jwtExpiresInSeconds,
      user: { email: config.adminEmail, role: 'admin' },
    })
  })

  router.use(makeRequireAdmin(config))

  router.get('/me', (_req, res) => {
    res.json({ user: { email: config.adminEmail, role: 'admin' } })
  })

  router.get('/overview', (_req, res) => {
    res.json(store.getOverview())
  })

  // ---------------------------------------------------------------- orders

  router.get('/orders', (req, res) => {
    const status = parseStatusFilter(req.query.status, ORDER_STATUSES, 'order')
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>)
    res.json({ ...store.listOrders({ status, limit, offset }), limit, offset })
  })

  router.get('/orders/:reference', (req, res) => {
    const order = store.getOrderByReference(String(req.params.reference ?? ''))
    if (!order) throw new HttpError(404, 'Order not found.', 'not_found')
    res.json({ order })
  })

  router.patch('/orders/:reference', (req, res) => {
    const { status } = validate(z.object({ status: z.enum(ORDER_STATUSES) }), req.body)
    const order = store.updateOrderStatus(String(req.params.reference ?? ''), status)
    if (!order) throw new HttpError(404, 'Order not found.', 'not_found')
    res.json({ order })
  })

  // --------------------------------------------------------------- samples

  router.get('/samples', (req, res) => {
    const status = parseStatusFilter(req.query.status, SAMPLE_STATUSES, 'sample')
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>)
    res.json({ ...store.listSamples({ status, limit, offset }), limit, offset })
  })

  router.get('/samples/:reference', (req, res) => {
    const sampleRequest = store.getSampleByReference(String(req.params.reference ?? ''))
    if (!sampleRequest) throw new HttpError(404, 'Sample request not found.', 'not_found')
    res.json({ sampleRequest })
  })

  router.patch('/samples/:reference', (req, res) => {
    const { status } = validate(z.object({ status: z.enum(SAMPLE_STATUSES) }), req.body)
    const sampleRequest = store.updateSampleStatus(String(req.params.reference ?? ''), status)
    if (!sampleRequest) throw new HttpError(404, 'Sample request not found.', 'not_found')
    res.json({ sampleRequest })
  })

  // ----------------------------------------------------- trade applications

  router.get('/trade-applications', (req, res) => {
    const status = parseStatusFilter(req.query.status, TRADE_STATUSES, 'trade application')
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>)
    res.json({ ...store.listTradeApplications({ status, limit, offset }), limit, offset })
  })

  router.get('/trade-applications/:reference', (req, res) => {
    const application = store.getTradeApplicationByReference(String(req.params.reference ?? ''))
    if (!application) throw new HttpError(404, 'Trade application not found.', 'not_found')
    res.json({ application })
  })

  router.patch('/trade-applications/:reference', (req, res) => {
    const { status } = validate(z.object({ status: z.enum(TRADE_STATUSES) }), req.body)
    const application = store.updateTradeStatus(String(req.params.reference ?? ''), status)
    if (!application) throw new HttpError(404, 'Trade application not found.', 'not_found')
    res.json({ application })
  })

  // -------------------------------------------------------------- messages

  router.get('/messages', (req, res) => {
    const status = parseStatusFilter(req.query.status, MESSAGE_STATUSES, 'message')
    const { limit, offset } = parsePagination(req.query as Record<string, unknown>)
    res.json({ ...store.listMessages({ status, limit, offset }), limit, offset })
  })

  router.patch('/messages/:reference', (req, res) => {
    const { status } = validate(z.object({ status: z.enum(MESSAGE_STATUSES) }), req.body)
    const message = store.updateMessageStatus(String(req.params.reference ?? ''), status)
    if (!message) throw new HttpError(404, 'Message not found.', 'not_found')
    res.json({ message })
  })

  // ------------------------------------------------------------ subscribers

  router.get('/newsletter', (_req, res) => {
    const items = store.listSubscribers()
    res.json({ items, total: items.length })
  })

  // ---------------------------------------------------------------- exports

  router.get('/export/:entity', (req, res) => {
    const entity = String(req.params.entity ?? '')
    const stamp = new Date().toISOString().slice(0, 10)

    if (entity === 'orders') {
      const orders = store.listOrders({ limit: 1_000_000, offset: 0 }).items
      sendCsv(
        res,
        `alsalem-orders-${stamp}.csv`,
        [
          'reference',
          'status',
          'createdAt',
          'customerType',
          'firstName',
          'lastName',
          'email',
          'phone',
          'company',
          'vatNumber',
          'shippingAddress',
          'projectName',
          'projectStage',
          'notes',
          'deliveryMethod',
          'paymentMethod',
          'productId',
          'productSlug',
          'productName',
          'finishId',
          'finishName',
          'quantity',
          'unit',
          'unitPrice',
          'lineTotal',
          'subtotal',
          'freight',
          'total',
          'currency',
        ],
        orderExportRows(orders),
      )
      return
    }

    if (entity === 'samples') {
      const rows = store
        .listSamples({ limit: 1_000_000, offset: 0 })
        .items.flatMap((request) =>
          request.items.map((item) => ({
            reference: request.reference,
            status: request.status,
            createdAt: request.createdAt,
            firstName: request.contact.firstName,
            lastName: request.contact.lastName,
            email: request.contact.email,
            phone: request.contact.phone,
            company: request.contact.company,
            shippingAddress: csvAddress(request.shipping),
            projectNotes: request.projectNotes,
            productId: item.productId,
            productName: item.name,
            finishId: item.finishId,
            finishName: item.finishName,
          })),
        )
      sendCsv(
        res,
        `alsalem-sample-requests-${stamp}.csv`,
        [
          'reference',
          'status',
          'createdAt',
          'firstName',
          'lastName',
          'email',
          'phone',
          'company',
          'shippingAddress',
          'projectNotes',
          'productId',
          'productName',
          'finishId',
          'finishName',
        ],
        rows,
      )
      return
    }

    if (entity === 'trade-applications') {
      const rows = store.listTradeApplications({ limit: 1_000_000, offset: 0 }).items
      sendCsv(
        res,
        `alsalem-trade-applications-${stamp}.csv`,
        [
          'reference',
          'status',
          'createdAt',
          'practiceName',
          'firstName',
          'lastName',
          'email',
          'phone',
          'website',
          'country',
          'role',
          'annualSpend',
          'projectTypes',
          'message',
        ],
        rows.map((row) => ({ ...row })),
      )
      return
    }

    if (entity === 'messages') {
      const rows = store.listMessages({ limit: 1_000_000, offset: 0 }).items
      sendCsv(
        res,
        `alsalem-messages-${stamp}.csv`,
        ['reference', 'status', 'createdAt', 'name', 'email', 'company', 'topic', 'message'],
        rows.map((row) => ({ ...row })),
      )
      return
    }

    if (entity === 'subscribers') {
      const rows = store.listSubscribers(1_000_000)
      sendCsv(res, `alsalem-subscribers-${stamp}.csv`, ['email', 'createdAt'], rows.map((row) => ({ ...row })))
      return
    }

    throw new HttpError(404, 'Unknown export type.', 'not_found')
  })

  return router
}
