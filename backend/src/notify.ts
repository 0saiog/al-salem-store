import type { AppConfig } from './config.js'
import type {
  ContactMessageDto,
  OrderDto,
  SampleRequestDto,
  TradeApplicationDto,
} from './types.js'
import { centsToAmount } from './utils.js'

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function row(label: string, value: string): string {
  return `<tr><td style="padding:6px 16px 6px 0;color:#77736a;font:12px/1.5 Arial,sans-serif;white-space:nowrap;vertical-align:top">${escapeHtml(label)}</td><td style="padding:6px 0;color:#161613;font:14px/1.5 Arial,sans-serif">${escapeHtml(value)}</td></tr>`
}

function shell(title: string, intro: string, body: string, footer: string): string {
  return `<!doctype html><html><body style="margin:0;background:#f4f1ea;padding:28px">
  <div style="max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #d9d3c7">
    <div style="background:#161613;color:#f4f1ea;padding:22px 28px;font:600 18px/1 Arial,sans-serif;letter-spacing:4px">STRATA<span style="color:#c6522d">.</span></div>
    <div style="padding:28px">
      <p style="margin:0 0 6px;color:#c6522d;font:600 11px/1.4 Arial,sans-serif;letter-spacing:2px;text-transform:uppercase">${escapeHtml(title)}</p>
      <h1 style="margin:0 0 18px;color:#161613;font:400 30px/1.15 Georgia,serif">${escapeHtml(intro)}</h1>
      ${body}
      <p style="margin:24px 0 0;color:#77736a;font:13px/1.6 Arial,sans-serif">${escapeHtml(footer)}</p>
    </div>
  </div></body></html>`
}

function addressLines(address: {
  addressLine1: string
  addressLine2: string
  city: string
  region: string
  postalCode: string
  country: string
}): string {
  return [address.addressLine1, address.addressLine2, [address.city, address.region, address.postalCode].filter(Boolean).join(', '), address.country]
    .filter(Boolean)
    .join('\n')
}

function table(rows: [string, string][]): string {
  return `<table role="presentation" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin:0 0 8px">${rows
    .map(([label, value]) => row(label, value))
    .join('')}</table>`
}

export interface Notifier {
  configured: boolean
  newOrder(order: OrderDto): void
  newSampleRequest(request: SampleRequestDto): void
  newTradeApplication(application: TradeApplicationDto): void
  newMessage(message: ContactMessageDto): void
}

/**
 * Optional email notifications through Resend (https://resend.com).
 * Without RESEND_API_KEY + NOTIFICATION_EMAIL every method is a quiet no-op;
 * requests are still stored in the database and visible in the admin desk.
 */
export function createNotifier(config: AppConfig): Notifier {
  const configured = Boolean(config.resendApiKey && config.notificationEmail)

  async function send(subject: string, html: string, replyTo?: string): Promise<void> {
    if (!configured) return
    try {
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${config.resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: config.emailFrom,
          to: [config.notificationEmail],
          subject,
          html,
          ...(replyTo ? { reply_to: replyTo } : {}),
        }),
      })
      if (!response.ok) {
        console.error(`[notify] Resend responded ${response.status}: ${(await response.text()).slice(0, 300)}`)
      }
    } catch (error) {
      console.error('[notify] Could not send email notification:', error)
    }
  }

  return {
    configured,
    newOrder(order) {
      if (!configured) return
      const customer = `${order.customer.firstName} ${order.customer.lastName}`
      const items = order.items
        .map(
          (item) =>
            `<tr><td style="padding:7px 0;border-bottom:1px solid #ece7dd;font:14px/1.5 Arial,sans-serif;color:#161613">${escapeHtml(item.name)}<br><span style="color:#77736a;font-size:12px">${escapeHtml(item.finishName)} · ${item.quantity} ${escapeHtml(item.unit)}</span></td><td style="padding:7px 0;border-bottom:1px solid #ece7dd;font:14px/1.5 Arial,sans-serif;color:#161613;text-align:right;white-space:nowrap">$${item.lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>`,
        )
        .join('')
      const body = `
        <p style="margin:0 0 16px;color:#3b3a35;font:15px/1.6 Arial,sans-serif">A new order request has arrived from the storefront. Confirm stock, freight and lead time, then send a proforma invoice.</p>
        ${table([
          ['Reference', order.reference],
          ['Customer', `${customer}${order.customer.company ? ` — ${order.customer.company}` : ''}`],
          ['Email', order.customer.email],
          ['Phone', order.customer.phone || '—'],
          ['Delivery', `${order.deliveryMethod} · ${order.paymentMethod}`],
          ['Ship to', addressLines(order.shipping)],
          ['Project', [order.project.name, order.project.stage].filter(Boolean).join(' · ') || '—'],
          ['Notes', order.project.notes || '—'],
        ])}
        <table role="presentation" cellspacing="0" cellpadding="0" style="width:100%;border-collapse:collapse;margin-top:14px">${items}
          <tr><td style="padding:12px 0 0;font:14px/1.5 Arial,sans-serif;color:#77736a">Subtotal</td><td style="padding:12px 0 0;text-align:right;font:14px/1.5 Arial,sans-serif">$${order.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</td></tr>
          <tr><td style="padding:3px 0;font:14px/1.5 Arial,sans-serif;color:#77736a">Estimated freight</td><td style="padding:3px 0;text-align:right;font:14px/1.5 Arial,sans-serif">${order.freight === 0 ? 'Complimentary' : `$${order.freight.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}</td></tr>
          <tr><td style="padding:8px 0 0;font:600 15px/1.5 Arial,sans-serif;color:#161613">Estimated total</td><td style="padding:8px 0 0;text-align:right;font:600 15px/1.5 Arial,sans-serif;color:#161613">$${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${order.currency}</td></tr>
        </table>`
      void send(
        `New order request ${order.reference} — $${order.total.toLocaleString('en-US')}`,
        shell('New order request', `Order ${order.reference}`, body, 'Reply to this email to contact the customer directly.'),
        order.customer.email,
      )
    },
    newSampleRequest(request) {
      if (!configured) return
      const items = request.items
        .map((item) => `${item.name} — ${item.finishName}`)
        .map((line) => `<li style="margin:0 0 4px;color:#161613;font:14px/1.5 Arial,sans-serif">${escapeHtml(line)}</li>`)
        .join('')
      const body = `
        <p style="margin:0 0 16px;color:#3b3a35;font:15px/1.6 Arial,sans-serif">A new sample box has been requested. Hand-cut the finishes below and dispatch within two working days.</p>
        ${table([
          ['Reference', request.reference],
          ['Contact', `${request.contact.firstName} ${request.contact.lastName}${request.contact.company ? ` — ${request.contact.company}` : ''}`],
          ['Email', request.contact.email],
          ['Phone', request.contact.phone || '—'],
          ['Ship to', addressLines(request.shipping)],
          ['Project notes', request.projectNotes || '—'],
        ])}
        <p style="margin:16px 0 6px;color:#77736a;font:12px/1.4 Arial,sans-serif;letter-spacing:1.2px;text-transform:uppercase">Samples (${request.items.length}/6)</p>
        <ul style="margin:0;padding:0 0 0 18px">${items}</ul>`
      void send(
        `New sample request ${request.reference}`,
        shell('Sample library', `Sample box ${request.reference}`, body, 'Samples are complimentary and limited to six finishes per request.'),
        request.contact.email,
      )
    },
    newTradeApplication(application) {
      if (!configured) return
      const body = `
        <p style="margin:0 0 16px;color:#3b3a35;font:15px/1.6 Arial,sans-serif">A practice has applied to the STRATA Trade Program.</p>
        ${table([
          ['Reference', application.reference],
          ['Practice', application.practiceName],
          ['Contact', `${application.firstName} ${application.lastName} — ${application.role}`],
          ['Email', application.email],
          ['Phone', application.phone || '—'],
          ['Website', application.website || '—'],
          ['Country', application.country],
          ['Annual spend', application.annualSpend],
          ['Project types', application.projectTypes || '—'],
          ['Message', application.message || '—'],
        ])}`
      void send(
        `New trade application ${application.reference} — ${application.practiceName}`,
        shell('Trade program', `Application ${application.reference}`, body, 'Review the practice and reply within one business day.'),
        application.email,
      )
    },
    newMessage(message) {
      if (!configured) return
      const body = `
        <p style="margin:0 0 16px;color:#3b3a35;font:15px/1.6 Arial,sans-serif">${escapeHtml(message.message).replaceAll('\n', '<br>')}</p>
        ${table([
          ['Reference', message.reference],
          ['From', `${message.name}${message.company ? ` — ${message.company}` : ''}`],
          ['Email', message.email],
          ['Topic', message.topic || 'General enquiry'],
        ])}`
      void send(
        `New enquiry ${message.reference} — ${message.topic || 'General'}`,
        shell('Contact desk', `Message ${message.reference}`, body, 'Reply to this email to respond directly.'),
        message.email,
      )
    },
  }
}

export function orderSummaryText(order: OrderDto): string {
  const lines = [
    `STRATA order request ${order.reference}`,
    `Status: ${order.status}`,
    ``,
    `Customer: ${order.customer.firstName} ${order.customer.lastName}`,
    ...(order.customer.company ? [`Practice: ${order.customer.company}`] : []),
    `Email: ${order.customer.email}`,
    ...(order.customer.phone ? [`Phone: ${order.customer.phone}`] : []),
    ``,
    `Ship to:`,
    addressLines(order.shipping),
    ``,
    `Delivery: ${order.deliveryMethod}`,
    `Payment: ${order.paymentMethod === 'trade_credit' ? 'Trade credit (Net 30)' : 'Proforma invoice — bank transfer'}`,
    ...(order.project.name ? [`Project: ${order.project.name}`] : []),
    ``,
    `Items:`,
    ...order.items.map(
      (item) =>
        `  ${item.quantity} ${item.unit} × ${item.name} (${item.finishName}) — $${item.lineTotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    ),
    ``,
    `Subtotal: $${order.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    `Estimated freight: ${order.freight === 0 ? 'Complimentary' : `$${order.freight.toLocaleString('en-US', { minimumFractionDigits: 2 })}`}`,
    `Estimated total: $${order.total.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${order.currency}`,
    ``,
    `This is an order request. Stock, freight and lead time are confirmed by the STRATA trade desk before payment.`,
  ]
  return lines.join('\n')
}

export { centsToAmount }
