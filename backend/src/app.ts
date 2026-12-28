import cors from 'cors'
import express, { type NextFunction, type Request, type Response } from 'express'
import { rateLimit } from 'express-rate-limit'
import helmet from 'helmet'
import type { AppConfig } from './config.js'
import { createNotifier, type Notifier } from './notify.js'
import { createAdminRouter } from './routes/admin.js'
import { createPublicRouter } from './routes/public.js'
import type { DataStore } from './store.js'
import { HttpError } from './utils.js'

export interface AppDependencies {
  config: AppConfig
  store: DataStore
  notifier?: Notifier
}

export function createApp({ config, store, notifier = createNotifier(config) }: AppDependencies) {
  const app = express()
  app.disable('x-powered-by')
  if (config.trustProxy) app.set('trust proxy', 1)

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  )

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin) return callback(null, true)
        const normalized = origin.replace(/\/$/, '')
        if (config.corsOrigins.includes('*') || config.corsOrigins.includes(normalized)) {
          return callback(null, true)
        }
        return callback(new HttpError(403, 'This origin is not allowed to call the API.', 'cors_denied'))
      },
      methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 86400,
    }),
  )

  app.use(express.json({ limit: '100kb' }))

  if (config.env !== 'test') {
    app.use((req, res, next) => {
      const startedAt = performance.now()
      res.on('finish', () => {
        if (req.path === '/api/health') return
        const ms = Math.round(performance.now() - startedAt)
        console.log(`${req.method} ${req.originalUrl} → ${res.statusCode} (${ms}ms)`)
      })
      next()
    })
  }

  const skipLimits = () => config.env === 'test'
  const limiterOptions = {
    standardHeaders: 'draft-8' as const,
    legacyHeaders: false,
    skip: skipLimits,
  }

  const generalLimiter = rateLimit({
    ...limiterOptions,
    windowMs: 15 * 60 * 1000,
    limit: 600,
    message: { error: 'Too many requests. Please slow down and try again shortly.', code: 'rate_limited' },
  })

  const writeLimiter = rateLimit({
    ...limiterOptions,
    windowMs: 10 * 60 * 1000,
    limit: 40,
    message: { error: 'Too many submissions from this connection. Please try again in a few minutes.', code: 'rate_limited' },
  })

  const loginLimiter = rateLimit({
    ...limiterOptions,
    windowMs: 15 * 60 * 1000,
    limit: 10,
    message: { error: 'Too many sign-in attempts. Please try again in a few minutes.', code: 'rate_limited' },
  })

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'strata-materials-api',
      emailNotifications: notifier.configured,
      time: new Date().toISOString(),
    })
  })

  app.use('/api', generalLimiter)
  app.use('/api', createPublicRouter(store, config, notifier, writeLimiter))
  app.use('/api/admin', createAdminRouter(store, config, notifier, loginLimiter))

  app.get('/', (_req, res) => {
    res.json({
      name: 'STRATA Materials API',
      health: '/api/health',
      catalog: '/api/catalog',
      admin: '/api/admin',
    })
  })

  app.use((_req, _res, next) => {
    next(new HttpError(404, 'Endpoint not found.', 'not_found'))
  })

  app.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    if (res.headersSent) return

    if (error instanceof HttpError) {
      res.status(error.status).json({
        error: error.message,
        code: error.code,
        ...(error.details !== undefined ? { details: error.details } : {}),
      })
      return
    }

    const type = (error as { type?: string } | null)?.type
    if (type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Request body must be valid JSON.', code: 'invalid_json' })
      return
    }
    if (type === 'entity.too.large') {
      res.status(413).json({ error: 'Request body is too large.', code: 'payload_too_large' })
      return
    }

    console.error('[error]', error)
    res.status(500).json({
      error: 'Something went wrong on our side. Please try again.',
      code: 'internal_error',
    })
  })

  return app
}
