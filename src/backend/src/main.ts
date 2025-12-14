import { createApp } from './app'
import { config } from './config'
import { logger } from './config/logger'
import { connectDatabase } from './database'
import { indexerService } from './modules/indexer/indexer.routes'

const startServer = async () => {
  try {
    // Connect to database
    logger.info('Connecting to database...')
    await connectDatabase()
    logger.info('Database connected successfully')

    // Create Express app
    const app = createApp()

    // Start server
    const server = app.listen(config.port, () => {
      logger.info(`Server running on port ${config.port}`)
      logger.info(`Environment: ${config.nodeEnv}`)
      logger.info(`Database type: ${config.database.type}`)
    })

    // Start blockchain indexer
    logger.info('Starting blockchain indexer...')
    await indexerService.start()

    // Graceful shutdown
    const shutdown = async (signal: string) => {
      logger.info(`${signal} received, shutting down gracefully...`)

      server.close(() => {
        logger.info('HTTP server closed')
      })

      await indexerService.stop()

      process.exit(0)
    }

    process.on('SIGTERM', () => shutdown('SIGTERM'))
    process.on('SIGINT', () => shutdown('SIGINT'))

  } catch (error) {
    logger.error('Failed to start server:', error)
    process.exit(1)
  }
}

// Start the server
startServer()
