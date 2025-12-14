import { Router } from 'express'
import { NotificationController } from './notification.controller'

const router = Router()
const notificationController = new NotificationController()

// POST /notifications/test - Send test email
router.post('/test', (req, res) => notificationController.testEmail(req, res))

export { router as notificationsRouter }
