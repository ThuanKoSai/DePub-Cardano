import { Request, Response, NextFunction } from 'express'
import { AuthService } from './auth.service'
import { logger } from '../config/logger'

const authService = new AuthService()

// Extend Express Request type to include user
declare global {
  namespace Express {
    interface Request {
      user?: {
        walletAddress: string
      }
    }
  }
}

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader) {
      return res.status(401).json({ error: 'No authorization header' })
    }

    const token = authHeader.replace('Bearer ', '')

    const decoded = authService.verifyToken(token)

    if (!decoded) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    req.user = { walletAddress: decoded.walletAddress }
    next()

  } catch (error) {
    logger.error('Auth middleware error:', error)
    res.status(401).json({ error: 'Authentication failed' })
  }
}

export const optionalAuthMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization

    if (authHeader) {
      const token = authHeader.replace('Bearer ', '')
      const decoded = authService.verifyToken(token)

      if (decoded) {
        req.user = { walletAddress: decoded.walletAddress }
      }
    }

    next()

  } catch (error) {
    logger.error('Optional auth middleware error:', error)
    next()
  }
}
