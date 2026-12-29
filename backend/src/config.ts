import 'dotenv/config'
import bcrypt from 'bcryptjs'
import path from 'node:path'

export type AppEnv = 'development' | 'production' | 'test'

export interface AppConfig {
  env: AppEnv
  port: number
  host: string
  databasePath: string
  corsOrigins: string[]
  adminEmail: string
  adminPasswordHash: string
  jwtSecret: string
  jwtExpiresInSeconds: number
  freeFreightThresholdCents: number
  standardFreightCents: number
  priorityFreightLowCents: number
  priorityFreightHighCents: number
  trustProxy: boolean
  resendApiKey: string
  emailFrom: string
  notificationEmail: string
  frontendUrl: string
}

const DEFAULT_CORS = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
  'https://0saiog.github.io',
]

function intFromEnv(value: string | undefined, fallback: number): number {
  const parsed = Number.parseInt(value ?? '', 10)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const appEnv: AppEnv =
    env.NODE_ENV === 'production' ? 'production' : env.NODE_ENV === 'test' ? 'test' : 'development'
  const isProduction = appEnv === 'production'

  const adminEmail = (env.ADMIN_EMAIL ?? 'admin@alsalem.store').trim().toLowerCase()
  const adminPassword = env.ADMIN_PASSWORD ?? (isProduction ? '' : 'alsalem-admin-dev')
  const adminPasswordHash =
    env.ADMIN_PASSWORD_HASH?.trim() || (adminPassword ? bcrypt.hashSync(adminPassword, 10) : '')

  const jwtSecret = env.JWT_SECRET?.trim() || (isProduction ? '' : 'alsalem-local-dev-jwt-secret')

  if (isProduction && !adminPasswordHash) {
    throw new Error('ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH) must be set in production.')
  }
  if (isProduction && !jwtSecret) {
    throw new Error('JWT_SECRET must be set in production.')
  }

  const corsRaw = env.CORS_ORIGINS?.trim()
  const corsOrigins = corsRaw
    ? corsRaw
        .split(',')
        .map((origin) => origin.trim().replace(/\/$/, ''))
        .filter(Boolean)
    : DEFAULT_CORS

  const databasePath =
    env.DATABASE_PATH?.trim() ||
    (appEnv === 'test' ? ':memory:' : path.resolve(process.cwd(), 'data', 'alsalem.db'))

  return {
    env: appEnv,
    port: intFromEnv(env.PORT, 4000),
    host: env.HOST?.trim() || '0.0.0.0',
    databasePath,
    corsOrigins,
    adminEmail,
    adminPasswordHash,
    jwtSecret: jwtSecret || 'alsalem-local-dev-jwt-secret',
    jwtExpiresInSeconds: intFromEnv(env.JWT_EXPIRES_IN_SECONDS, 60 * 60 * 12),
    freeFreightThresholdCents: intFromEnv(env.FREE_FREIGHT_THRESHOLD_CENTS, 3_000_000),
    standardFreightCents: intFromEnv(env.STANDARD_FREIGHT_CENTS, 90_000),
    priorityFreightLowCents: intFromEnv(env.PRIORITY_FREIGHT_LOW_CENTS, 160_000),
    priorityFreightHighCents: intFromEnv(env.PRIORITY_FREIGHT_HIGH_CENTS, 110_000),
    trustProxy: isProduction || env.TRUST_PROXY === '1',
    resendApiKey: env.RESEND_API_KEY?.trim() || '',
    emailFrom: env.EMAIL_FROM?.trim() || 'Al-Salem Store <onboarding@resend.dev>',
    notificationEmail: env.NOTIFICATION_EMAIL?.trim() || adminEmail,
    frontendUrl: (env.FRONTEND_URL?.trim() || 'https://0saiog.github.io/al-salem-store').replace(/\/$/, ''),
  }
}
