import { Request, Response } from 'express'
import { EmailService } from './email.service'
import { logger } from '../../config/logger'

export class NotificationController {
  private emailService: EmailService

  constructor() {
    this.emailService = new EmailService()
  }

  async testEmail(req: Request, res: Response) {
    try {
      const { to } = req.body

      if (!to) {
        return res.status(400).json({ error: 'Email address required' })
      }

      const isConnected = await this.emailService.testConnection()

      if (!isConnected) {
        return res.status(500).json({ error: 'Email service not configured' })
      }

      await this.emailService.sendWelcomeEmail(to, 'test_wallet_address')

      res.json({ message: 'Test email sent successfully' })
    } catch (error) {
      logger.error('Error sending test email:', error)
      res.status(500).json({ error: 'Failed to send test email' })
    }
  }
}
