import { Request, Response } from 'express'
import { AuthService } from './auth.service'
import { logger } from '../config/logger'

export class AuthController {
  private authService: AuthService

  constructor() {
    this.authService = new AuthService()
  }

  async getChallenge(req: Request, res: Response) {
    try {
      const { walletAddress } = req.body

      if (!walletAddress) {
        return res.status(400).json({ error: 'Wallet address required' })
      }

      const message = this.authService.generateChallenge(walletAddress)

      res.json({ message })

    } catch (error) {
      logger.error('Error generating challenge:', error)
      res.status(500).json({ error: 'Failed to generate challenge' })
    }
  }

  async verifySignature(req: Request, res: Response) {
    try {
      const { walletAddress, signature, key } = req.body

      if (!walletAddress || !signature || !key) {
        return res.status(400).json({
          error: 'Wallet address, signature, and key required'
        })
      }

      const result = await this.authService.verifySignature(walletAddress, signature, key)

      if (!result.success) {
        return res.status(401).json({ error: result.error })
      }

      res.json({
        token: result.token,
        walletAddress
      })

    } catch (error) {
      logger.error('Error verifying signature:', error)
      res.status(500).json({ error: 'Failed to verify signature' })
    }
  }

  async verifyToken(req: Request, res: Response) {
    try {
      const { token } = req.body

      if (!token) {
        return res.status(400).json({ error: 'Token required' })
      }

      const decoded = this.authService.verifyToken(token)

      if (!decoded) {
        return res.status(401).json({ error: 'Invalid token' })
      }

      res.json({
        valid: true,
        walletAddress: decoded.walletAddress
      })

    } catch (error) {
      logger.error('Error verifying token:', error)
      res.status(500).json({ error: 'Failed to verify token' })
    }
  }
}
