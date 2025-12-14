import { Router } from 'express'
import { AuthController } from './auth.controller'

const router = Router()
const authController = new AuthController()

// POST /auth/challenge - Get challenge message for wallet signature
router.post('/challenge', (req, res) => authController.getChallenge(req, res))

// POST /auth/verify - Verify signed message and get JWT token
router.post('/verify', (req, res) => authController.verifySignature(req, res))

// POST /auth/verify-token - Verify JWT token validity
router.post('/verify-token', (req, res) => authController.verifyToken(req, res))

export { router as authRouter }
