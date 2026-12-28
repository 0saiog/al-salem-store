import { Router, type RequestHandler } from 'express'
import { CATALOG, CATALOG_BY_ID, findFinish } from '../catalog.js'
import type { AppConfig } from '../config.js'
import type { Notifier } from '../notify.js'
import type { DataStore } from '../store.js'
import type { DeliveryMethod, NewOrder, OrderItemDto } from '../types.js'
import { HttpError, centsToAmount } from '../utils.js'
import {
  contactSchema,
  newsletterSchema,
  orderSchema,
  sampleRequestSchema,
  tradeApplicationSchema,
  validate,
} from '../validation.js'

export function calculateFreightCents(method: DeliveryMethod, subtotalCents: number, config: AppConfig): number {
  const freeStandard = subtotalCents >= config.freeFreightThresholdCents
  if (method === 'collect') return 0
  if (method === 'priority') {
    return freeStandard ? config.priorityFreightHighCents : config.priorityFreightLowCents
  }
  return freeStandard ? 0 : config.standardFreightCents
}

export function createPublicRouter(
  store: DataStore,
  config: AppConfig,
  notifier: Notifier,
  writeLimiter: RequestHandler,
): Router {
  const router = Router()

  router.get('/catalog', (_req, res) => {
    res.json({
      currency: 'USD',
      freeFreightThreshold: centsToAmount(config.freeFreightThresholdCents),
      products: CATALOG.map((product) => ({
        ...product,
        price: centsToAmount(product.priceCents),
      })),
    })
  })

  router.post('/orders', writeLimiter, (req, res) => {
    const input = validate(orderSchema, req.body)

    const seen = new Set<string>()
    const items: OrderItemDto[] = []
    let subtotalCents = 0

    input.items.forEach((item, index) => {
      const key = `${item.productId}:${item.finishId}`
      if (seen.has(key)) {
        throw new HttpError(
          400,
          'This order contains the same material and finish twice. Adjust the quantity on a single line instead.',
          'duplicate_item',
          [{ path: `items.${index}`, message: 'Duplicate material and finish' }],
        )
      }
      seen.add(key)

      const product = CATALOG_BY_ID.get(item.productId)
      if (!product) {
        throw new HttpError(
          400,
          'One of the materials in your order is no longer available. Remove it and try again.',
          'unknown_product',
          [{ path: `items.${index}.productId`, message: 'Unknown product' }],
        )
      }
      const finish = findFinish(product, item.finishId)
      if (!finish) {
        throw new HttpError(
          400,
          `Choose an available finish for ${product.name}.`,
          'unknown_finish',
          [{ path: `items.${index}.finishId`, message: 'Unknown finish' }],
        )
      }
      if (item.quantity < product.minQty) {
        throw new HttpError(
          400,
          `${product.name} has a minimum order of ${product.minQty} ${product.unit}.`,
          'minimum_quantity',
          [{ path: `items.${index}.quantity`, message: `Minimum quantity is ${product.minQty}` }],
        )
      }

      const lineTotalCents = product.priceCents * item.quantity
      subtotalCents += lineTotalCents
      items.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        finishId: finish.id,
        finishName: finish.name,
        quantity: item.quantity,
        unit: product.unit,
        unitPrice: centsToAmount(product.priceCents),
        lineTotal: centsToAmount(lineTotalCents),
      })
    })

    const freightCents = calculateFreightCents(input.deliveryMethod, subtotalCents, config)
    const newOrder: NewOrder = {
      customer: {
        customerType: input.customer.customerType,
        firstName: input.customer.firstName,
        lastName: input.customer.lastName,
        email: input.customer.email,
        phone: input.customer.phone,
        company: input.customer.company,
        vatNumber: input.customer.vatNumber,
      },
      shipping: input.shipping,
      project: input.project,
      deliveryMethod: input.deliveryMethod,
      paymentMethod: input.paymentMethod,
      items,
      subtotalCents,
      freightCents,
      totalCents: subtotalCents + freightCents,
    }

    const order = store.createOrder(newOrder)
    notifier.newOrder(order)
    res.status(201).json({ order })
  })

  router.get('/orders/:reference', (req, res) => {
    const email = typeof req.query.email === 'string' ? req.query.email.trim() : ''
    if (!email) {
      throw new HttpError(400, 'Enter the email address used on the order to view it.', 'email_required')
    }
    const order = store.getOrderByReference(req.params.reference ?? '', email)
    if (!order) {
      throw new HttpError(404, 'Order not found. Check the reference and email address.', 'not_found')
    }
    res.json({ order })
  })

  router.post('/samples', writeLimiter, (req, res) => {
    const input = validate(sampleRequestSchema, req.body)
    const items = input.items.map((item, index) => {
      const product = CATALOG_BY_ID.get(item.productId)
      if (!product) {
        throw new HttpError(400, 'One of the selected samples is no longer available.', 'unknown_product', [
          { path: `items.${index}.productId`, message: 'Unknown product' },
        ])
      }
      const finish = findFinish(product, item.finishId)
      if (!finish) {
        throw new HttpError(400, `Choose an available finish for ${product.name}.`, 'unknown_finish', [
          { path: `items.${index}.finishId`, message: 'Unknown finish' },
        ])
      }
      return {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        finishId: finish.id,
        finishName: finish.name,
      }
    })

    const sampleRequest = store.createSampleRequest({
      contact: input.contact,
      shipping: input.shipping,
      projectNotes: input.projectNotes,
      items,
    })
    notifier.newSampleRequest(sampleRequest)
    res.status(201).json({ sampleRequest })
  })

  router.post('/trade-applications', writeLimiter, (req, res) => {
    const input = validate(tradeApplicationSchema, req.body)
    const application = store.createTradeApplication({
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      practiceName: input.practiceName,
      website: input.website,
      country: input.country,
      role: input.role,
      annualSpend: input.annualSpend,
      projectTypes: input.projectTypes,
      message: input.message,
    })
    notifier.newTradeApplication(application)
    res.status(201).json({ application })
  })

  router.post('/newsletter', writeLimiter, (req, res) => {
    const input = validate(newsletterSchema, req.body)
    const result = store.subscribeNewsletter(input.email)
    res.status(result.alreadySubscribed ? 200 : 201).json(result)
  })

  router.post('/contact', writeLimiter, (req, res) => {
    const input = validate(contactSchema, req.body)
    const message = store.createMessage({
      name: input.name,
      email: input.email,
      company: input.company,
      topic: input.topic,
      message: input.message,
    })
    notifier.newMessage(message)
    res.status(201).json({ message })
  })

  return router
}
