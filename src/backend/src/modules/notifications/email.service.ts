import nodemailer, { Transporter } from 'nodemailer'
import { config } from '../../config'
import { logger } from '../../config/logger'

export class EmailService {
  private transporter: Transporter

  constructor() {
    this.transporter = nodemailer.createTransport({
      host: config.email.host,
      port: config.email.port,
      secure: false, // Use TLS
      auth: {
        user: config.email.user,
        pass: config.email.password,
      },
    })
  }

  async sendBookPurchaseNotification(to: string, bookTitle: string, buyer: string) {
    try {
      await this.transporter.sendMail({
        from: config.email.user,
        to,
        subject: `New Purchase: ${bookTitle}`,
        html: `
          <h2>Congratulations! Your book has been purchased</h2>
          <p>Someone just purchased your book <strong>"${bookTitle}"</strong></p>
          <p>Buyer: ${buyer}</p>
          <p>You will receive royalties automatically through the smart contract.</p>
          <br>
          <p>Best regards,<br>DePub Team</p>
        `,
      })

      logger.info(`Purchase notification sent to ${to}`)
    } catch (error) {
      logger.error('Error sending purchase notification:', error)
    }
  }

  async sendNewCommentNotification(to: string, bookTitle: string, commenter: string, comment: string) {
    try {
      await this.transporter.sendMail({
        from: config.email.user,
        to,
        subject: `New Comment on "${bookTitle}"`,
        html: `
          <h2>New Comment on Your Book</h2>
          <p>Someone commented on <strong>"${bookTitle}"</strong></p>
          <p><strong>From:</strong> ${commenter}</p>
          <p><strong>Comment:</strong></p>
          <blockquote>${comment}</blockquote>
          <br>
          <p>Best regards,<br>DePub Team</p>
        `,
      })

      logger.info(`Comment notification sent to ${to}`)
    } catch (error) {
      logger.error('Error sending comment notification:', error)
    }
  }

  async sendCrowdfundSuccessNotification(to: string, projectTitle: string, totalRaised: number) {
    try {
      await this.transporter.sendMail({
        from: config.email.user,
        to,
        subject: `Crowdfunding Success: ${projectTitle}`,
        html: `
          <h2>Congratulations! Your crowdfunding campaign succeeded</h2>
          <p>Your project <strong>"${projectTitle}"</strong> has reached its goal!</p>
          <p>Total raised: ${totalRaised} ADA</p>
          <p>You can now claim the funds from the smart contract.</p>
          <br>
          <p>Best regards,<br>DePub Team</p>
        `,
      })

      logger.info(`Crowdfund success notification sent to ${to}`)
    } catch (error) {
      logger.error('Error sending crowdfund success notification:', error)
    }
  }

  async sendWelcomeEmail(to: string, walletAddress: string) {
    try {
      await this.transporter.sendMail({
        from: config.email.user,
        to,
        subject: 'Welcome to DePub!',
        html: `
          <h2>Welcome to DePub - Decentralized Publishing</h2>
          <p>Thank you for joining our platform!</p>
          <p>Your wallet address: <code>${walletAddress}</code></p>
          <h3>What you can do:</h3>
          <ul>
            <li>Publish and mint your books as NFTs</li>
            <li>Buy and sell books on the marketplace</li>
            <li>Start crowdfunding campaigns for your projects</li>
            <li>Earn automatic royalties on every sale</li>
          </ul>
          <br>
          <p>Best regards,<br>DePub Team</p>
        `,
      })

      logger.info(`Welcome email sent to ${to}`)
    } catch (error) {
      logger.error('Error sending welcome email:', error)
    }
  }

  async testConnection(): Promise<boolean> {
    try {
      await this.transporter.verify()
      logger.info('Email service connection verified')
      return true
    } catch (error) {
      logger.error('Email service connection failed:', error)
      return false
    }
  }
}
