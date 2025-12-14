import jwt from 'jsonwebtoken'
import { Lucid, Message, fromText } from 'lucid-cardano'
import { config } from '../config'
import { logger } from '../config/logger'
import { UserService } from '../modules/users/user.service'

interface ChallengeData {
  walletAddress: string
  nonce: string
  timestamp: number
}

// Store challenges in memory (in production, use Redis)
const challenges = new Map<string, ChallengeData>()

export class AuthService {
  private userService: UserService

  constructor() {
    this.userService = new UserService()
  }

  generateChallenge(walletAddress: string): string {
    const nonce = this.generateNonce()
    const timestamp = Date.now()

    const message = `Sign this message to authenticate with DePub:

Wallet: ${walletAddress}
Nonce: ${nonce}
Time: ${new Date(timestamp).toISOString()}

This request will not trigger a blockchain transaction or cost any fees.`

    challenges.set(walletAddress, { walletAddress, nonce, timestamp })

    // Clean up old challenges (older than 5 minutes)
    this.cleanupOldChallenges()

    return message
  }

  async verifySignature(
    walletAddress: string,
    signature: string,
    key: string
  ): Promise<{ success: boolean; token?: string; error?: string }> {
    try {
      const challenge = challenges.get(walletAddress)

      if (!challenge) {
        return { success: false, error: 'Challenge not found or expired' }
      }

      // Check if challenge is not too old (5 minutes)
      if (Date.now() - challenge.timestamp > 5 * 60 * 1000) {
        challenges.delete(walletAddress)
        return { success: false, error: 'Challenge expired' }
      }

      // Reconstruct the message
      const message = `Sign this message to authenticate with DePub:

Wallet: ${walletAddress}
Nonce: ${challenge.nonce}
Time: ${new Date(challenge.timestamp).toISOString()}

This request will not trigger a blockchain transaction or cost any fees.`

      // Verify the signature using Cardano wallet verification
      // Note: In production, you'd use proper Cardano signature verification
      // This is a simplified version
      const isValid = await this.verifyCardanoSignature(walletAddress, message, signature, key)

      if (!isValid) {
        return { success: false, error: 'Invalid signature' }
      }

      // Remove used challenge
      challenges.delete(walletAddress)

      // Find or create user
      let user = await this.userService.findByAddress(walletAddress)
      if (!user) {
        user = await this.userService.create({ walletAddress })
      }

      // Generate JWT token
      const token = this.generateToken(walletAddress)

      return { success: true, token }

    } catch (error) {
      logger.error('Error verifying signature:', error)
      return { success: false, error: 'Verification failed' }
    }
  }

  private async verifyCardanoSignature(
    address: string,
    message: string,
    signature: string,
    key: string
  ): Promise<boolean> {
    try {
      // TODO: Implement proper Cardano signature verification
      // This would involve checking the signature against the wallet's public key
      // For now, this is a placeholder

      // In production, use:
      // - CIP-8 (Cardano message signing standard)
      // - Verify signature using cardano-serialization-lib

      return true // Placeholder
    } catch (error) {
      logger.error('Error verifying Cardano signature:', error)
      return false
    }
  }

  generateToken(walletAddress: string): string {
    return jwt.sign(
      { walletAddress },
      config.auth.jwtSecret,
      { expiresIn: config.auth.jwtExpiresIn }
    )
  }

  verifyToken(token: string): { walletAddress: string } | null {
    try {
      const decoded = jwt.verify(token, config.auth.jwtSecret) as { walletAddress: string }
      return decoded
    } catch (error) {
      logger.error('Error verifying token:', error)
      return null
    }
  }

  private generateNonce(): string {
    return Math.random().toString(36).substring(2, 15) +
           Math.random().toString(36).substring(2, 15)
  }

  private cleanupOldChallenges() {
    const now = Date.now()
    const maxAge = 5 * 60 * 1000 // 5 minutes

    for (const [address, challenge] of challenges.entries()) {
      if (now - challenge.timestamp > maxAge) {
        challenges.delete(address)
      }
    }
  }
}
