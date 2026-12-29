import assert from 'node:assert/strict'
import { after, before, describe, it } from 'node:test'
import request from 'supertest'
import { createApp } from '../src/app.js'
import { loadConfig, type AppConfig } from '../src/config.js'
import { createDatabase } from '../src/db.js'
import { DataStore } from '../src/store.js'

const config: AppConfig = loadConfig({ NODE_ENV: 'test' })
const db = createDatabase(':memory:')
const store = new DataStore(db)
const app = createApp({ config, store })

const flush = () => new Promise((resolve) => setImmediate(resolve))

after(() => {
  db.close()
})

const validCustomer = {
  customerType: 'practice',
  firstName: 'Mona',
  lastName: 'Hassan',
  email: 'Mona@Example.com',
  phone: '+20 100 000 0000',
  company: 'Nile Build Co',
  vatNumber: '',
}

const validShipping = {
  addressLine1: '12 Corniche El Nil',
  addressLine2: 'Floor 3',
  city: 'Cairo',
  region: 'Cairo Governorate',
  postalCode: '11511',
  country: 'Egypt',
}

function orderPayload(overrides: Record<string, unknown> = {}) {
  return {
    customer: validCustomer,
    shipping: validShipping,
    project: { name: 'Maadi Residence', stage: 'Superstructure', notes: 'Curbside delivery' },
    deliveryMethod: 'standard',
    paymentMethod: 'invoice',
    items: [
      { productId: 'cem-01', finishId: 'cem-ii-a-l', quantity: 40 },
      { productId: 'reb-04', finishId: 'rebar-12', quantity: 2 },
    ],
    acceptTerms: true,
    ...overrides,
  }
}

describe('service basics', () => {
  it('reports health and indicates email notifications are off without a key', async () => {
    const res = await request(app).get('/api/health').expect(200)
    assert.equal(res.body.ok, true)
    assert.equal(res.body.emailNotifications, false)
  })

  it('publishes the public catalog with prices in Egyptian pounds', async () => {
    const res = await request(app).get('/api/catalog').expect(200)
    assert.equal(res.body.currency, 'EGP')
    assert.equal(res.body.freeFreightThreshold, 30000)
    assert.equal(res.body.products.length, 16)
    const cement = res.body.products.find((p: { id: string }) => p.id === 'cem-01')
    assert.equal(cement.price, 255)
    assert.equal(cement.unit, '50 kg bag')
    assert.equal(cement.minQty, 40)
  })

  it('returns JSON 404 for unknown endpoints', async () => {
    const res = await request(app).get('/api/nope').expect(404)
    assert.equal(res.body.code, 'not_found')
  })

  it('rejects malformed JSON with a clear error', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Content-Type', 'application/json')
      .send('{"broken":')
      .expect(400)
    assert.equal(res.body.code, 'invalid_json')
  })
})

describe('orders', () => {
  it('prices an order from the server catalog and ignores client-supplied prices', async () => {
    const payload = orderPayload()
    const tampered = {
      ...payload,
      subtotal: 1,
      total: 1,
      items: payload.items.map((item) => ({ ...item, price: 0.01, unitPrice: 0.01, lineTotal: 0.01 })),
    }
    const res = await request(app).post('/api/orders').send(tampered).expect(201)
    const order = res.body.order
    assert.match(order.reference, /^ALS-\d{6}-[A-Z2-9]{4}$/)
    assert.equal(order.status, 'requested')
    assert.equal(order.currency, 'EGP')
    // 40 x EGP 255 + 2 x EGP 35,500 = EGP 81,200 — above the EGP 30,000 free-delivery threshold
    assert.equal(order.subtotal, 81200)
    assert.equal(order.freight, 0)
    assert.equal(order.total, 81200)
    assert.equal(order.items[0].unitPrice, 255)
    assert.equal(order.items[0].finishName, 'CEM II/A-L 42.5N')
    assert.equal(order.items[1].lineTotal, 71000)
    assert.equal(order.customer.email, 'mona@example.com')
  })

  it('charges standard delivery below the threshold and priority surcharge', async () => {
    const small = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ productId: 'agg-07', finishId: 'agg-20', quantity: 20 }] }))
      .expect(201)
    // 20 x EGP 300 = EGP 6,000 -> EGP 900 standard delivery
    assert.equal(small.body.order.subtotal, 6000)
    assert.equal(small.body.order.freight, 900)
    assert.equal(small.body.order.total, 6900)

    const priority = await request(app)
      .post('/api/orders')
      .send(
        orderPayload({
          deliveryMethod: 'priority',
          items: [{ productId: 'agg-07', finishId: 'agg-20', quantity: 20 }],
        }),
      )
      .expect(201)
    assert.equal(priority.body.order.freight, 1600)

    const priorityLarge = await request(app)
      .post('/api/orders')
      .send(orderPayload({ deliveryMethod: 'priority' }))
      .expect(201)
    assert.equal(priorityLarge.body.order.freight, 1100)

    const collect = await request(app)
      .post('/api/orders')
      .send(
        orderPayload({
          deliveryMethod: 'collect',
          items: [{ productId: 'agg-07', finishId: 'agg-20', quantity: 20 }],
        }),
      )
      .expect(201)
    assert.equal(collect.body.order.freight, 0)
  })

  it('enforces minimum quantities and rejects unknown products or options', async () => {
    const tooFew = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ productId: 'cem-01', finishId: 'cem-ii-a-l', quantity: 30 }] }))
      .expect(400)
    assert.equal(tooFew.body.code, 'minimum_quantity')
    assert.match(tooFew.body.error, /minimum order of 40/)

    const unknownProduct = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ productId: 'fake-99', finishId: 'agg-20', quantity: 20 }] }))
      .expect(400)
    assert.equal(unknownProduct.body.code, 'unknown_product')

    const unknownFinish = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [{ productId: 'cem-01', finishId: 'neon-pink', quantity: 40 }] }))
      .expect(400)
    assert.equal(unknownFinish.body.code, 'unknown_finish')
  })

  it('rejects duplicate material + option lines', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send(
        orderPayload({
          items: [
            { productId: 'cem-01', finishId: 'cem-ii-a-l', quantity: 40 },
            { productId: 'cem-01', finishId: 'cem-ii-a-l', quantity: 45 },
          ],
        }),
      )
      .expect(400)
    assert.equal(res.body.code, 'duplicate_item')
  })

  it('validates contact details and terms', async () => {
    const badEmail = await request(app)
      .post('/api/orders')
      .send(orderPayload({ customer: { ...validCustomer, email: 'not-an-email' } }))
      .expect(400)
    assert.equal(badEmail.body.code, 'validation_error')
    assert.equal(badEmail.body.details[0].path, 'customer.email')

    const noTerms = await request(app)
      .post('/api/orders')
      .send(orderPayload({ acceptTerms: false }))
      .expect(400)
    assert.equal(noTerms.body.code, 'validation_error')

    const empty = await request(app)
      .post('/api/orders')
      .send(orderPayload({ items: [] }))
      .expect(400)
    assert.equal(empty.body.code, 'validation_error')

    const creditWithoutCompany = await request(app)
      .post('/api/orders')
      .send(orderPayload({ paymentMethod: 'trade_credit', customer: { ...validCustomer, company: '' } }))
      .expect(400)
    assert.match(creditWithoutCompany.body.error, /company name is required/i)

    const noPostcode = await request(app)
      .post('/api/orders')
      .send(orderPayload({ shipping: { ...validShipping, postalCode: '' } }))
      .expect(201)
    assert.equal(noPostcode.body.order.shipping.postalCode, '')
  })

  it('lets a customer look up an order only with the matching email', async () => {
    const created = await request(app).post('/api/orders').send(orderPayload()).expect(201)
    const reference = created.body.order.reference

    const ok = await request(app)
      .get(`/api/orders/${reference}`)
      .query({ email: 'mona@example.com' })
      .expect(200)
    assert.equal(ok.body.order.reference, reference)

    await request(app)
      .get(`/api/orders/${reference}`)
      .query({ email: 'someone-else@example.com' })
      .expect(404)

    await request(app).get(`/api/orders/${reference}`).expect(400)
  })
})

describe('sample requests', () => {
  const samplePayload = {
    contact: { firstName: 'Omar', lastName: 'Fathy', email: 'omar@fathy.example', phone: '', company: 'Fathy Contracting' },
    shipping: validShipping,
    projectNotes: 'Concrete for raft and columns',
    items: [
      { productId: 'cem-01', finishId: 'cem-ii-a-l' },
      { productId: 'xps-13', finishId: 'xps-50' },
    ],
  }

  it('creates a sample request with a reference', async () => {
    const res = await request(app).post('/api/samples').send(samplePayload).expect(201)
    assert.match(res.body.sampleRequest.reference, /^SMP-\d{6}-[A-Z2-9]{4}$/)
    assert.equal(res.body.sampleRequest.items.length, 2)
    assert.equal(res.body.sampleRequest.items[0].name, 'Portland Cement')
  })

  it('rejects duplicate options and boxes with more than six samples', async () => {
    const duplicate = await request(app)
      .post('/api/samples')
      .send({ ...samplePayload, items: [samplePayload.items[0], samplePayload.items[0]] })
      .expect(400)
    assert.equal(duplicate.body.code, 'validation_error')

    const seven = Array.from({ length: 7 }, (_, i) => ({ productId: `id-${i}`, finishId: 'xps-50' }))
    const tooMany = await request(app)
      .post('/api/samples')
      .send({ ...samplePayload, items: seven })
      .expect(400)
    assert.equal(tooMany.body.code, 'validation_error')
  })

  it('rejects unavailable options', async () => {
    const res = await request(app)
      .post('/api/samples')
      .send({ ...samplePayload, items: [{ productId: 'cem-01', finishId: 'neon-pink' }] })
      .expect(400)
    assert.equal(res.body.code, 'unknown_finish')
  })
})

describe('contractor applications, newsletter and contact', () => {
  it('stores a contractor account application', async () => {
    const res = await request(app)
      .post('/api/trade-applications')
      .send({
        firstName: 'Salma',
        lastName: 'Adel',
        email: 'salma@buildco.example',
        phone: '+201112223334',
        practiceName: 'Build Co Contracting',
        website: 'https://buildco.example',
        country: 'Egypt',
        role: 'Main contractor',
        annualSpend: 'EGP 2m–5m',
        projectTypes: 'Residential, industrial',
        message: 'We build concrete frames and need scheduled rebar and ready-mix deliveries.',
        acceptTerms: true,
      })
      .expect(201)
    const application = res.body.application
    assert.match(application.reference, /^TRD-\d{6}-[A-Z2-9]{4}$/)
    assert.equal(application.status, 'received')
    assert.equal(application.practiceName, 'Build Co Contracting')
  })

  it('validates contractor applications', async () => {
    const res = await request(app)
      .post('/api/trade-applications')
      .send({ firstName: 'A', email: 'bad', practiceName: 'X' })
      .expect(400)
    assert.equal(res.body.code, 'validation_error')
  })

  it('subscribes to the newsletter once', async () => {
    await request(app).post('/api/newsletter').send({ email: 'reader@example.com' }).expect(201)
    const again = await request(app).post('/api/newsletter').send({ email: 'READER@example.com' }).expect(200)
    assert.equal(again.body.alreadySubscribed, true)
    await request(app).post('/api/newsletter').send({ email: 'nope' }).expect(400)
  })

  it('stores a contact message', async () => {
    const res = await request(app)
      .post('/api/contact')
      .send({
        name: 'Karim',
        email: 'karim@example.com',
        company: 'Build Co',
        topic: 'Technical question',
        message: 'Which admixture do you recommend for CEM II/A-L in hot weather?',
      })
      .expect(201)
    assert.match(res.body.message.reference, /^MSG-\d{6}-[A-Z2-9]{4}$/)
  })
})

describe('admin desk', () => {
  let token = ''

  before(async () => {
    const res = await request(app)
      .post('/api/admin/login')
      .send({ email: config.adminEmail, password: 'alsalem-admin-dev' })
      .expect(200)
    token = res.body.token
  })

  it('rejects bad credentials and missing tokens', async () => {
    await request(app)
      .post('/api/admin/login')
      .send({ email: config.adminEmail, password: 'wrong-password' })
      .expect(401)
    await request(app).get('/api/admin/overview').expect(401)
  })

  it('summarises stored records', async () => {
    const res = await request(app).get('/api/admin/overview').set('Authorization', `Bearer ${token}`).expect(200)
    assert.equal(res.body.stats.orders.total, 7)
    assert.ok(res.body.stats.orders.value > 0)
    assert.equal(res.body.stats.samples.total, 1)
    assert.equal(res.body.stats.tradeApplications.total, 1)
    assert.equal(res.body.stats.messages.total, 1)
    assert.equal(res.body.stats.subscribers.total, 1)
    assert.equal(res.body.recentOrders.length, 5)
  })

  it('lists records and updates workflow status', async () => {
    const orders = await request(app).get('/api/admin/orders').set('Authorization', `Bearer ${token}`).expect(200)
    assert.equal(orders.body.total, 7)
    const reference = orders.body.items[0].reference

    const patched = await request(app)
      .patch(`/api/admin/orders/${reference}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'confirmed' })
      .expect(200)
    assert.equal(patched.body.order.status, 'confirmed')

    await request(app)
      .patch(`/api/admin/orders/${reference}`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'teleported' })
      .expect(400)

    const filtered = await request(app)
      .get('/api/admin/orders')
      .query({ status: 'confirmed' })
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    assert.equal(filtered.body.total, 1)
  })

  it('exports CSV with escaped values and a UTF-8 BOM', async () => {
    const res = await request(app)
      .get('/api/admin/export/orders')
      .set('Authorization', `Bearer ${token}`)
      .expect(200)
    assert.match(res.headers['content-type'], /text\/csv/)
    assert.match(res.headers['content-disposition'], /alsalem-orders-\d{4}-\d{2}-\d{2}\.csv/)
    const text: string = res.text
    assert.ok(text.startsWith('\uFEFFreference,status,createdAt'))
    assert.match(text, /cem-01/)
    // 7 orders -> 11 item rows (five single-line orders and four two-line orders)
    assert.equal(text.trim().split('\r\n').length, 1 + 11)
  })

  it('404s unknown exports', async () => {
    await request(app).get('/api/admin/export/aliens').set('Authorization', `Bearer ${token}`).expect(404)
  })
})

// Allow pending notification promises (quiet no-ops in tests) to settle before the DB closes.
after(flush)
