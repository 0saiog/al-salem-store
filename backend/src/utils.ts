import { randomBytes } from 'node:crypto'

export class HttpError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(status: number, message: string, code = 'request_error', details?: unknown) {
    super(message)
    this.name = 'HttpError'
    this.status = status
    this.code = code
    this.details = details
  }
}

const REF_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

export function makeReference(prefix: 'STR' | 'SMP' | 'TRD' | 'MSG'): string {
  const now = new Date()
  const date = [
    String(now.getUTCFullYear()).slice(2),
    String(now.getUTCMonth() + 1).padStart(2, '0'),
    String(now.getUTCDate()).padStart(2, '0'),
  ].join('')
  const bytes = randomBytes(4)
  let suffix = ''
  for (const byte of bytes) suffix += REF_ALPHABET[byte % REF_ALPHABET.length]
  return `${prefix}-${date}-${suffix}`
}

export function addDays(days: number): string {
  const date = new Date()
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString()
}

export function centsToAmount(cents: number): number {
  return Math.round(cents) / 100
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function csvEscape(value: unknown): string {
  if (value === null || value === undefined) return ''
  const text = String(value)
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

export function toCsv(columns: string[], rows: Record<string, unknown>[]): string {
  const header = columns.join(',')
  const body = rows.map((row) => columns.map((column) => csvEscape(row[column])).join(',')).join('\r\n')
  return `\uFEFF${header}\r\n${body}${body ? '\r\n' : ''}`
}

export function parsePagination(query: Record<string, unknown>): { limit: number; offset: number } {
  const rawLimit = Number.parseInt(String(query.limit ?? '50'), 10)
  const rawOffset = Number.parseInt(String(query.offset ?? '0'), 10)
  const limit = Number.isFinite(rawLimit) ? Math.min(Math.max(rawLimit, 1), 100) : 50
  const offset = Number.isFinite(rawOffset) ? Math.max(rawOffset, 0) : 0
  return { limit, offset }
}

export function parseCsvParam(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}
