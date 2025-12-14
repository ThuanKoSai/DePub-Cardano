import { AppDataSource } from '../../database'
import { Book } from './entities/book.entity'
import { logger } from '../../config/logger'

export class BookService {
  private bookRepository = AppDataSource.getRepository(Book)

  async findAll(page: number = 1, limit: number = 20) {
    try {
      const [books, total] = await this.bookRepository.findAndCount({
        skip: (page - 1) * limit,
        take: limit,
        order: { createdAt: 'DESC' },
      })

      return {
        books,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      }
    } catch (error) {
      logger.error('Error finding books:', error)
      throw error
    }
  }

  async findById(id: string): Promise<Book | null> {
    try {
      return await this.bookRepository.findOne({
        where: { id },
        relations: ['comments', 'comments.user'],
      })
    } catch (error) {
      logger.error('Error finding book:', error)
      return null
    }
  }

  async findByAuthor(author: string) {
    try {
      return await this.bookRepository.find({
        where: { author },
        order: { createdAt: 'DESC' },
      })
    } catch (error) {
      logger.error('Error finding books by author:', error)
      throw error
    }
  }

  async indexBook(data: {
    txHash: string
    policyId: string
    assetName: string
    metadata: any
  }): Promise<Book> {
    try {
      const id = `${data.policyId}.${data.assetName}`

      // Check if book already exists
      const existing = await this.findById(id)
      if (existing) {
        return existing
      }

      const book = this.bookRepository.create({
        id,
        policyId: data.policyId,
        assetName: data.assetName,
        title: data.metadata?.title || 'Untitled',
        author: data.metadata?.author || '',
        description: data.metadata?.description,
        ipfsHash: data.metadata?.ipfsHash || '',
        coverImageHash: data.metadata?.coverImageHash,
        price: data.metadata?.price || 0,
        royaltyPercent: data.metadata?.royaltyPercent || 0,
        txHash: data.txHash,
        metadata: data.metadata,
      })

      return await this.bookRepository.save(book)
    } catch (error) {
      logger.error('Error indexing book:', error)
      throw error
    }
  }

  async incrementViews(id: string): Promise<void> {
    try {
      await this.bookRepository.increment({ id }, 'views', 1)
    } catch (error) {
      logger.error('Error incrementing views:', error)
    }
  }

  async incrementPurchases(id: string): Promise<void> {
    try {
      await this.bookRepository.increment({ id }, 'purchases', 1)
    } catch (error) {
      logger.error('Error incrementing purchases:', error)
    }
  }

  async search(query: string, page: number = 1, limit: number = 20) {
    try {
      const [books, total] = await this.bookRepository
        .createQueryBuilder('book')
        .where('book.title ILIKE :query', { query: `%${query}%` })
        .orWhere('book.author ILIKE :query', { query: `%${query}%` })
        .orWhere('book.description ILIKE :query', { query: `%${query}%` })
        .skip((page - 1) * limit)
        .take(limit)
        .orderBy('book.createdAt', 'DESC')
        .getManyAndCount()

      return {
        books,
        total,
        page,
        totalPages: Math.ceil(total / limit),
      }
    } catch (error) {
      logger.error('Error searching books:', error)
      throw error
    }
  }
}
