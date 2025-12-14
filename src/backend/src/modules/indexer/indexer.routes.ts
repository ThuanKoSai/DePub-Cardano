import { Router } from 'express'
import { IndexerController } from './indexer.controller'
import { IndexerService } from './indexer.service'

const router = Router()
const indexerService = new IndexerService()
const indexerController = new IndexerController(indexerService)

// GET /indexer/status - Get indexer sync status
router.get('/status', (req, res) => indexerController.getStatus(req, res))

// POST /indexer/sync - Manually trigger sync
router.post('/sync', (req, res) => indexerController.triggerSync(req, res))

export { router as indexerRouter, indexerService }
