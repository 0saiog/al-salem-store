export function asset(file: string): string {
  return `${import.meta.env.BASE_URL}images/${file}`
}

const egp = new Intl.NumberFormat('en-EG', {
  style: 'currency',
  currency: 'EGP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function money(value: number): string {
  return egp.format(value)
}

export function cx(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(' ')
}

export function formatDate(iso: string): string {
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })
}

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function makeReference(prefix: 'ALS' | 'SMP' | 'TRD' | 'MSG'): string {
  const now = new Date()
  const date = [
    String(now.getFullYear()).slice(2),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('')
  const bytes = new Uint8Array(4)
  crypto.getRandomValues(bytes)
  let suffix = ''
  for (const byte of bytes) suffix += REF_ALPHABET[byte % REF_ALPHABET.length]
  return `${prefix}-${date}-${suffix}`
}

const MIN_ORDER_UNITS: Record<string, string> = {
  'm³': 'm³',
  'm²': 'm²',
  tonne: 'tonnes',
  sheet: 'sheets',
  block: 'blocks',
  '50 kg bag': '50 kg bags',
  '25 kg bag': '25 kg bags',
  '1,000 bricks': '× 1,000 bricks',
  'roll — 10 m²': 'rolls (10 m² each)',
  'sheet — 1220 × 2440': 'sheets (1220 × 2440 mm)',
}

export function minOrderLabel(minQty: number, unit: string): string {
  return `${minQty.toLocaleString('en-US')} ${MIN_ORDER_UNITS[unit] ?? unit}`
}

export function deliveryLabel(method: string): string {
  if (method === 'priority') return 'Priority scheduled delivery'
  if (method === 'collect') return 'Collect from Shaq El-Thoaban yard'
  return 'Standard delivery'
}

export function paymentLabel(method: string): string {
  return method === 'trade_credit' ? 'Contractor credit — Net 30' : 'Proforma invoice — bank transfer'
}

export function orderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    requested: 'Request received',
    confirmed: 'Confirmed',
    in_production: 'In production',
    shipped: 'Dispatched',
    completed: 'Completed',
    cancelled: 'Cancelled',
    processing: 'Processing',
    dispatched: 'Dispatched',
    received: 'Received',
    reviewing: 'Under review',
    approved: 'Approved',
    declined: 'Declined',
    new: 'New',
    read: 'Read',
    replied: 'Replied',
    archived: 'Archived',
  }
  return labels[status] ?? status
}
