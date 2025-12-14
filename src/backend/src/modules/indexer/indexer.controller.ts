import { Request, Response } from 'express'
import { IndexerService } from './indexer.service'
import { logger } from '../../config/logger'

export class IndexerController {
  private indexerService: IndexerService

  constructor(indexerService: IndexerService) {
    this.indexerService = indexerService
  }

  async getStatus(req: Request, res: Response) {
    try {
      const status = await this.indexerService.getStatus()
      res.json(status)
    } catch (error) {
      logger.error('Error getting indexer status:', error)
      res.status(500).json({ error: 'Failed to get indexer status' })
    }
  }

  async triggerSync(req: Request, res: Response) {
    try {
      await this.indexerService.syncBlockchain()
      res.json({ message: 'Sync triggered successfully' })
    } catch (error) {
      logger.error('Error triggering sync:', error)
      res.status(500).json({ error: 'Failed to trigger sync' })
    }
  }
}
