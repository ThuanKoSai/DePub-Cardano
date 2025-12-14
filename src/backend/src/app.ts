import express, { Express, Request, Response, NextFunction } from 'express'
import cors from 'cors'
import { config } from './config'
import { logger } from './config/logger'

// Import routes
import { authRouter } from './auth/auth.routes'
import { usersRouter } from './modules/users/users.routes'
import { indexerRouter } from './modules/indexer/indexer.routes'
import { notificationsRouter } from './modules/notifications/notifications.routes'

export const createApp = (): Express => {
  const app = express()

  // Middleware
  app.use(cors())
  app.use(express.json())
  app.use(express.urlencoded({ extended: true }))

  // Request logging
  app.use((req: Request, res: Response, next: NextFunction) => {
    logger.info(`${req.method} ${req.path}`)
    next()
  })

  // Health check
  app.get('/health', (req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    })
  })

  // API routes
  app.use('/api/auth', authRouter)
  app.use('/api', usersRouter)
  app.use('/api/indexer', indexerRouter)
  app.use('/api/notifications', notificationsRouter)

  // 404 handler
  app.use((req: Request, res: Response) => {
    res.status(404).json({ error: 'Route not found' })
  })

  // Error handler
  app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
    logger.error('Unhandled error:', err)
    res.status(500).json({
      error: 'Internal server error',
      message: config.nodeEnv === 'development' ? err.message : undefined,
    })
  })

  return app
}
