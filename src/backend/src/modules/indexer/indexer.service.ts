import { BlockFrostAPI } from '@blockfrost/blockfrost-js'
import { config } from '../../config'
import { logger } from '../../config/logger'
import { BookService } from '../users/book.service'

export class IndexerService {
  private blockfrost: BlockFrostAPI
  private bookService: BookService
  private isRunning: boolean = false
  private currentSlot: number

  constructor() {
    this.blockfrost = new BlockFrostAPI({
      projectId: config.blockchain.blockfrostApiKey,
      network: config.blockchain.network.toLowerCase() as any,
    })
    this.bookService = new BookService()
    this.currentSlot = config.indexer.startSlot
  }

  async start() {
    if (this.isRunning) {
      logger.warn('Indexer is already running')
      return
    }

    this.isRunning = true
    logger.info('Starting blockchain indexer...')

    // Run indexer every X milliseconds
    setInterval(() => {
      this.syncBlockchain()
    }, config.indexer.intervalMs)

    // Run immediately on start
    await this.syncBlockchain()
  }

  async stop() {
    this.isRunning = false
    logger.info('Indexer stopped')
  }

  async syncBlockchain() {
    try {
      logger.info('Syncing blockchain data...')

      // Get latest block
      const latestBlock = await this.blockfrost.blocksLatest()
      const latestSlot = latestBlock.slot || 0

      if (this.currentSlot >= latestSlot) {
        logger.info('Already synced to latest block')
        return
      }

      // Sync transactions from current slot to latest
      await this.syncTransactions(this.currentSlot, latestSlot)

      this.currentSlot = latestSlot
      logger.info(`Synced to slot ${latestSlot}`)

    } catch (error) {
      logger.error('Error syncing blockchain:', error)
    }
  }

  private async syncTransactions(fromSlot: number, toSlot: number) {
    try {
      // TODO: Get transactions from minting policy
      // This is a simplified example - you'd need to filter by your minting policy ID

      // Get addresses related to your smart contracts
      const scriptAddresses = await this.getScriptAddresses()

      for (const address of scriptAddresses) {
        const txs = await this.blockfrost.addressesTransactions(address, {
          from: fromSlot.toString(),
          to: toSlot.toString(),
        })

        for (const tx of txs) {
          await this.processTx(tx.tx_hash)
        }
      }

    } catch (error) {
      logger.error('Error syncing transactions:', error)
    }
  }

  private async processTx(txHash: string) {
    try {
      const tx = await this.blockfrost.txs(txHash)
      const utxos = await this.blockfrost.txsUtxos(txHash)

      // Check if this is a book minting transaction
      const mintedAssets = this.extractMintedAssets(utxos)

      for (const asset of mintedAssets) {
        // Get metadata
        const metadata = await this.blockfrost.txsMetadata(txHash)

        // Save book to database
        await this.bookService.indexBook({
          txHash,
          policyId: asset.policyId,
          assetName: asset.assetName,
          metadata: metadata[0]?.json_metadata,
        })

        logger.info(`Indexed book: ${asset.policyId}.${asset.assetName}`)
      }

    } catch (error) {
      logger.error(`Error processing tx ${txHash}:`, error)
    }
  }

  private extractMintedAssets(utxos: any) {
    const minted: Array<{ policyId: string; assetName: string }> = []

    for (const output of utxos.outputs) {
      for (const amount of output.amount) {
        if (amount.unit !== 'lovelace' && parseInt(amount.quantity) > 0) {
          // Extract policy ID and asset name
          const policyId = amount.unit.slice(0, 56)
          const assetName = amount.unit.slice(56)

          minted.push({ policyId, assetName })
        }
      }
    }

    return minted
  }

  private async getScriptAddresses(): Promise<string[]> {
    // TODO: Return your smart contract addresses
    // These would be the addresses of your minting policy and market validators
    return []
  }

  async getStatus() {
    const latestBlock = await this.blockfrost.blocksLatest()

    return {
      isRunning: this.isRunning,
      currentSlot: this.currentSlot,
      latestSlot: latestBlock.slot,
      syncProgress: ((this.currentSlot / (latestBlock.slot || 1)) * 100).toFixed(2) + '%',
    }
  }
}
