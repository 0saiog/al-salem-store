import type { DatabaseSync } from 'node:sqlite'
import type {
  AddressDto,
  ContactMessageDto,
  ListResult,
  MessageStatus,
  NewContactMessage,
  NewOrder,
  NewSampleRequest,
  NewTradeApplication,
  OrderDto,
  OrderStatus,
  OverviewDto,
  SampleRequestDto,
  SampleStatus,
  TradeApplicationDto,
  TradeStatus,
} from './types.js'
import { centsToAmount, makeReference, nowIso } from './utils.js'

type Row = Record<string, unknown>

const str = (value: unknown): string => (value === null || value === undefined ? '' : String(value))
const num = (value: unknown): number => Number(value ?? 0)

function mapAddress(row: Row): AddressDto {
  return {
    addressLine1: str(row.address_line1),
    addressLine2: str(row.address_line2),
    city: str(row.city),
    region: str(row.region),
    postalCode: str(row.postal_code),
    country: str(row.country),
  }
}

export class DataStore {
  constructor(private readonly db: DatabaseSync) {}

  // ---------------------------------------------------------------- orders

  createOrder(order: NewOrder): OrderDto {
    const now = nowIso()
    const reference = makeReference('STR')
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const result = this.db
        .prepare(
          `INSERT INTO orders (
            reference, status, customer_type, first_name, last_name, email, phone, company, vat_number,
            address_line1, address_line2, city, region, postal_code, country,
            project_name, project_stage, notes, delivery_method, payment_method,
            subtotal_cents, freight_cents, total_cents, currency, created_at, updated_at
          ) VALUES (?, 'requested', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'USD', ?, ?)`,
        )
        .run(
          reference,
          order.customer.customerType,
          order.customer.firstName,
          order.customer.lastName,
          order.customer.email,
          order.customer.phone,
          order.customer.company,
          order.customer.vatNumber,
          order.shipping.addressLine1,
          order.shipping.addressLine2,
          order.shipping.city,
          order.shipping.region,
          order.shipping.postalCode,
          order.shipping.country,
          order.project.name,
          order.project.stage,
          order.project.notes,
          order.deliveryMethod,
          order.paymentMethod,
          order.subtotalCents,
          order.freightCents,
          order.totalCents,
          now,
          now,
        )
      const orderId = Number(result.lastInsertRowid)
      const insertItem = this.db.prepare(
        `INSERT INTO order_items (
          order_id, product_id, product_slug, product_name, finish_id, finish_name,
          quantity, unit, unit_price_cents, line_total_cents
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      for (const item of order.items) {
        insertItem.run(
          orderId,
          item.productId,
          item.slug,
          item.name,
          item.finishId,
          item.finishName,
          item.quantity,
          item.unit,
          Math.round(item.unitPrice * 100),
          Math.round(item.lineTotal * 100),
        )
      }
      this.db.exec('COMMIT')
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
    return this.getOrderByReference(reference)!
  }

  private orderItems(orderId: number): OrderDto['items'] {
    const rows = this.db
      .prepare('SELECT * FROM order_items WHERE order_id = ? ORDER BY id')
      .all(orderId) as Row[]
    return rows.map((row) => ({
      productId: str(row.product_id),
      slug: str(row.product_slug),
      name: str(row.product_name),
      finishId: str(row.finish_id),
      finishName: str(row.finish_name),
      quantity: num(row.quantity),
      unit: str(row.unit),
      unitPrice: centsToAmount(num(row.unit_price_cents)),
      lineTotal: centsToAmount(num(row.line_total_cents)),
    }))
  }

  private mapOrder(row: Row): OrderDto {
    return {
      reference: str(row.reference),
      status: str(row.status) as OrderStatus,
      createdAt: str(row.created_at),
      updatedAt: str(row.updated_at),
      customer: {
        customerType: str(row.customer_type),
        firstName: str(row.first_name),
        lastName: str(row.last_name),
        email: str(row.email),
        phone: str(row.phone),
        company: str(row.company),
        vatNumber: str(row.vat_number),
      },
      shipping: mapAddress(row),
      project: {
        name: str(row.project_name),
        stage: str(row.project_stage),
        notes: str(row.notes),
      },
      deliveryMethod: str(row.delivery_method) as OrderDto['deliveryMethod'],
      paymentMethod: str(row.payment_method) as OrderDto['paymentMethod'],
      items: this.orderItems(num(row.id)),
      subtotal: centsToAmount(num(row.subtotal_cents)),
      freight: centsToAmount(num(row.freight_cents)),
      total: centsToAmount(num(row.total_cents)),
      currency: str(row.currency) || 'USD',
    }
  }

  getOrderByReference(reference: string, email?: string): OrderDto | null {
    const normalized = reference.trim().toUpperCase()
    const row = email
      ? (this.db
          .prepare('SELECT * FROM orders WHERE reference = ? AND lower(email) = ?')
          .get(normalized, email.trim().toLowerCase()) as Row | undefined)
      : (this.db.prepare('SELECT * FROM orders WHERE reference = ?').get(normalized) as Row | undefined)
    return row ? this.mapOrder(row) : null
  }

  listOrders(options: { status?: string; limit: number; offset: number }): ListResult<OrderDto> {
    const where = options.status ? 'WHERE status = ?' : ''
    const params = options.status ? [options.status] : []
    const total = num(
      (this.db.prepare(`SELECT COUNT(*) AS c FROM orders ${where}`).get(...params) as Row | undefined)?.c,
    )
    const rows = this.db
      .prepare(`SELECT * FROM orders ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...params, options.limit, options.offset) as Row[]
    return { items: rows.map((row) => this.mapOrder(row)), total }
  }

  updateOrderStatus(reference: string, status: OrderStatus): OrderDto | null {
    const result = this.db
      .prepare('UPDATE orders SET status = ?, updated_at = ? WHERE reference = ?')
      .run(status, nowIso(), reference.trim().toUpperCase())
    if (result.changes === 0) return null
    return this.getOrderByReference(reference)
  }

  // --------------------------------------------------------------- samples

  createSampleRequest(input: NewSampleRequest): SampleRequestDto {
    const now = nowIso()
    const reference = makeReference('SMP')
    this.db.exec('BEGIN IMMEDIATE')
    try {
      const result = this.db
        .prepare(
          `INSERT INTO sample_requests (
            reference, status, first_name, last_name, email, phone, company,
            address_line1, address_line2, city, region, postal_code, country,
            project_notes, created_at, updated_at
          ) VALUES (?, 'requested', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          reference,
          input.contact.firstName,
          input.contact.lastName,
          input.contact.email,
          input.contact.phone,
          input.contact.company,
          input.shipping.addressLine1,
          input.shipping.addressLine2,
          input.shipping.city,
          input.shipping.region,
          input.shipping.postalCode,
          input.shipping.country,
          input.projectNotes,
          now,
          now,
        )
      const requestId = Number(result.lastInsertRowid)
      const insertItem = this.db.prepare(
        `INSERT INTO sample_items (sample_request_id, product_id, product_slug, product_name, finish_id, finish_name)
         VALUES (?, ?, ?, ?, ?, ?)`,
      )
      for (const item of input.items) {
        insertItem.run(requestId, item.productId, item.slug, item.name, item.finishId, item.finishName)
      }
      this.db.exec('COMMIT')
    } catch (error) {
      this.db.exec('ROLLBACK')
      throw error
    }
    return this.getSampleByReference(reference)!
  }

  private sampleItems(requestId: number): SampleRequestDto['items'] {
    const rows = this.db
      .prepare('SELECT * FROM sample_items WHERE sample_request_id = ? ORDER BY id')
      .all(requestId) as Row[]
    return rows.map((row) => ({
      productId: str(row.product_id),
      slug: str(row.product_slug),
      name: str(row.product_name),
      finishId: str(row.finish_id),
      finishName: str(row.finish_name),
    }))
  }

  private mapSample(row: Row): SampleRequestDto {
    return {
      reference: str(row.reference),
      status: str(row.status) as SampleStatus,
      createdAt: str(row.created_at),
      updatedAt: str(row.updated_at),
      contact: {
        firstName: str(row.first_name),
        lastName: str(row.last_name),
        email: str(row.email),
        phone: str(row.phone),
        company: str(row.company),
      },
      shipping: mapAddress(row),
      projectNotes: str(row.project_notes),
      items: this.sampleItems(num(row.id)),
    }
  }

  getSampleByReference(reference: string, email?: string): SampleRequestDto | null {
    const normalized = reference.trim().toUpperCase()
    const row = email
      ? (this.db
          .prepare('SELECT * FROM sample_requests WHERE reference = ? AND lower(email) = ?')
          .get(normalized, email.trim().toLowerCase()) as Row | undefined)
      : (this.db
          .prepare('SELECT * FROM sample_requests WHERE reference = ?')
          .get(normalized) as Row | undefined)
    return row ? this.mapSample(row) : null
  }

  listSamples(options: { status?: string; limit: number; offset: number }): ListResult<SampleRequestDto> {
    const where = options.status ? 'WHERE status = ?' : ''
    const params = options.status ? [options.status] : []
    const total = num(
      (this.db
        .prepare(`SELECT COUNT(*) AS c FROM sample_requests ${where}`)
        .get(...params) as Row | undefined)?.c,
    )
    const rows = this.db
      .prepare(`SELECT * FROM sample_requests ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...params, options.limit, options.offset) as Row[]
    return { items: rows.map((row) => this.mapSample(row)), total }
  }

  updateSampleStatus(reference: string, status: SampleStatus): SampleRequestDto | null {
    const result = this.db
      .prepare('UPDATE sample_requests SET status = ?, updated_at = ? WHERE reference = ?')
      .run(status, nowIso(), reference.trim().toUpperCase())
    if (result.changes === 0) return null
    return this.getSampleByReference(reference)
  }

  // ---------------------------------------------------- trade applications

  createTradeApplication(input: NewTradeApplication): TradeApplicationDto {
    const now = nowIso()
    const reference = makeReference('TRD')
    this.db
      .prepare(
        `INSERT INTO trade_applications (
          reference, status, first_name, last_name, email, phone, practice_name, website, country,
          role, annual_spend, project_types, message, created_at, updated_at
        ) VALUES (?, 'received', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        reference,
        input.firstName,
        input.lastName,
        input.email,
        input.phone,
        input.practiceName,
        input.website,
        input.country,
        input.role,
        input.annualSpend,
        input.projectTypes,
        input.message,
        now,
        now,
      )
    return this.getTradeApplicationByReference(reference)!
  }

  private mapTradeApplication(row: Row): TradeApplicationDto {
    return {
      reference: str(row.reference),
      status: str(row.status) as TradeStatus,
      createdAt: str(row.created_at),
      updatedAt: str(row.updated_at),
      firstName: str(row.first_name),
      lastName: str(row.last_name),
      email: str(row.email),
      phone: str(row.phone),
      practiceName: str(row.practice_name),
      website: str(row.website),
      country: str(row.country),
      role: str(row.role),
      annualSpend: str(row.annual_spend),
      projectTypes: str(row.project_types),
      message: str(row.message),
    }
  }

  getTradeApplicationByReference(reference: string, email?: string): TradeApplicationDto | null {
    const normalized = reference.trim().toUpperCase()
    const row = email
      ? (this.db
          .prepare('SELECT * FROM trade_applications WHERE reference = ? AND lower(email) = ?')
          .get(normalized, email.trim().toLowerCase()) as Row | undefined)
      : (this.db
          .prepare('SELECT * FROM trade_applications WHERE reference = ?')
          .get(normalized) as Row | undefined)
    return row ? this.mapTradeApplication(row) : null
  }

  listTradeApplications(options: {
    status?: string
    limit: number
    offset: number
  }): ListResult<TradeApplicationDto> {
    const where = options.status ? 'WHERE status = ?' : ''
    const params = options.status ? [options.status] : []
    const total = num(
      (this.db
        .prepare(`SELECT COUNT(*) AS c FROM trade_applications ${where}`)
        .get(...params) as Row | undefined)?.c,
    )
    const rows = this.db
      .prepare(
        `SELECT * FROM trade_applications ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
      )
      .all(...params, options.limit, options.offset) as Row[]
    return { items: rows.map((row) => this.mapTradeApplication(row)), total }
  }

  updateTradeStatus(reference: string, status: TradeStatus): TradeApplicationDto | null {
    const result = this.db
      .prepare('UPDATE trade_applications SET status = ?, updated_at = ? WHERE reference = ?')
      .run(status, nowIso(), reference.trim().toUpperCase())
    if (result.changes === 0) return null
    return this.getTradeApplicationByReference(reference)
  }

  // -------------------------------------------------------------- messages

  createMessage(input: NewContactMessage): ContactMessageDto {
    const now = nowIso()
    const reference = makeReference('MSG')
    this.db
      .prepare(
        `INSERT INTO contact_messages (reference, status, name, email, company, topic, message, created_at, updated_at)
         VALUES (?, 'new', ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(reference, input.name, input.email, input.company, input.topic, input.message, now, now)
    return this.getMessageByReference(reference)!
  }

  private mapMessage(row: Row): ContactMessageDto {
    return {
      reference: str(row.reference),
      status: str(row.status) as MessageStatus,
      createdAt: str(row.created_at),
      updatedAt: str(row.updated_at),
      name: str(row.name),
      email: str(row.email),
      company: str(row.company),
      topic: str(row.topic),
      message: str(row.message),
    }
  }

  getMessageByReference(reference: string, email?: string): ContactMessageDto | null {
    const normalized = reference.trim().toUpperCase()
    const row = email
      ? (this.db
          .prepare('SELECT * FROM contact_messages WHERE reference = ? AND lower(email) = ?')
          .get(normalized, email.trim().toLowerCase()) as Row | undefined)
      : (this.db
          .prepare('SELECT * FROM contact_messages WHERE reference = ?')
          .get(normalized) as Row | undefined)
    return row ? this.mapMessage(row) : null
  }

  listMessages(options: { status?: string; limit: number; offset: number }): ListResult<ContactMessageDto> {
    const where = options.status ? 'WHERE status = ?' : ''
    const params = options.status ? [options.status] : []
    const total = num(
      (this.db
        .prepare(`SELECT COUNT(*) AS c FROM contact_messages ${where}`)
        .get(...params) as Row | undefined)?.c,
    )
    const rows = this.db
      .prepare(`SELECT * FROM contact_messages ${where} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`)
      .all(...params, options.limit, options.offset) as Row[]
    return { items: rows.map((row) => this.mapMessage(row)), total }
  }

  updateMessageStatus(reference: string, status: MessageStatus): ContactMessageDto | null {
    const result = this.db
      .prepare('UPDATE contact_messages SET status = ?, updated_at = ? WHERE reference = ?')
      .run(status, nowIso(), reference.trim().toUpperCase())
    if (result.changes === 0) return null
    return this.getMessageByReference(reference)
  }

  // ------------------------------------------------------------ newsletter

  subscribeNewsletter(email: string): { subscribed: true; alreadySubscribed: boolean } {
    const result = this.db
      .prepare('INSERT INTO newsletter_subscribers (email, created_at) VALUES (?, ?) ON CONFLICT(email) DO NOTHING')
      .run(email.trim().toLowerCase(), nowIso())
    return { subscribed: true, alreadySubscribed: result.changes === 0 }
  }

  listSubscribers(limit = 1000, offset = 0): { email: string; createdAt: string }[] {
    const rows = this.db
      .prepare('SELECT email, created_at FROM newsletter_subscribers ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?')
      .all(limit, offset) as Row[]
    return rows.map((row) => ({ email: str(row.email), createdAt: str(row.created_at) }))
  }

  // -------------------------------------------------------------- overview

  getOverview(): OverviewDto {
    const count = (sql: string): number =>
      num((this.db.prepare(sql).get() as Row | undefined)?.c ?? 0)

    const ordersTotal = count('SELECT COUNT(*) AS c FROM orders')
    const ordersOpen = count(
      "SELECT COUNT(*) AS c FROM orders WHERE status IN ('requested', 'confirmed', 'in_production')",
    )
    const ordersValueCents = count("SELECT COALESCE(SUM(total_cents), 0) AS c FROM orders WHERE status != 'cancelled'")
    const samplesTotal = count('SELECT COUNT(*) AS c FROM sample_requests')
    const samplesOpen = count(
      "SELECT COUNT(*) AS c FROM sample_requests WHERE status IN ('requested', 'processing')",
    )
    const tradeTotal = count('SELECT COUNT(*) AS c FROM trade_applications')
    const tradeOpen = count(
      "SELECT COUNT(*) AS c FROM trade_applications WHERE status IN ('received', 'reviewing')",
    )
    const messagesTotal = count('SELECT COUNT(*) AS c FROM contact_messages')
    const messagesOpen = count("SELECT COUNT(*) AS c FROM contact_messages WHERE status = 'new'")
    const subscribersTotal = count('SELECT COUNT(*) AS c FROM newsletter_subscribers')

    return {
      stats: {
        orders: { total: ordersTotal, open: ordersOpen, value: centsToAmount(ordersValueCents) },
        samples: { total: samplesTotal, open: samplesOpen },
        tradeApplications: { total: tradeTotal, open: tradeOpen },
        messages: { total: messagesTotal, open: messagesOpen },
        subscribers: { total: subscribersTotal },
      },
      recentOrders: this.listOrders({ limit: 5, offset: 0 }).items,
    }
  }
}
