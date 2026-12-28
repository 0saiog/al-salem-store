export function asset(file: string): string {
  return `${import.meta.env.BASE_URL}images/${file}`
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

export function money(value: number): string {
  return usd.format(value)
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

export function makeReference(prefix: 'STR' | 'SMP' | 'TRD' | 'MSG'): string {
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

export function deliveryLabel(method: string): string {
  if (method === 'priority') return 'Priority delivery'
  if (method === 'collect') return 'Collect from warehouse'
  return 'Standard delivery'
}

export function paymentLabel(method: string): string {
  return method === 'trade_credit' ? 'Trade credit — Net 30' : 'Proforma invoice — bank transfer'
}

export function orderStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    requested: 'Request received',
    confirmed: 'Confirmed',
    in_production: 'In production',
    shipped: 'Shipped',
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
