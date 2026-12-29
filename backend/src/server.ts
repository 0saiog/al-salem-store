import { createApp } from './app.js'
import { loadConfig } from './config.js'
import { createDatabase } from './db.js'
import { DataStore } from './store.js'

const config = loadConfig()
const db = createDatabase(config.databasePath)
const store = new DataStore(db)
const app = createApp({ config, store })

const server = app.listen(config.port, config.host, () => {
  console.log(`Al-Salem Store API listening on http://${config.host}:${config.port} (${config.env})`)
  console.log(`Database: ${config.databasePath}`)
  console.log(
    config.resendApiKey && config.notificationEmail
      ? `Email notifications → ${config.notificationEmail}`
      : 'Email notifications are off (set RESEND_API_KEY and NOTIFICATION_EMAIL to enable)',
  )
})

server.on('error', (error) => {
  console.error('Server failed to start:', error)
  process.exit(1)
})

function shutdown(signal: string): void {
  console.log(`\n${signal} received — closing server…`)
  server.close(() => {
    try {
      db.close()
    } catch {
      // Database was already closed.
    }
    process.exit(0)
  })
  setTimeout(() => process.exit(1), 5000).unref()
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))
