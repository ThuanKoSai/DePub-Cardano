import { Request, Response } from 'express'
import { BookService } from './book.service'
import { CommentService } from './comment.service'
import { logger } from '../../config/logger'

export class BookController {
  private bookService: BookService
  private commentService: CommentService

  constructor() {
    this.bookService = new BookService()
    this.commentService = new CommentService()
  }

  async getAll(req: Request, res: Response) {
    try {
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 20

      const result = await this.bookService.findAll(page, limit)
      res.json(result)
    } catch (error) {
      logger.error('Error getting books:', error)
      res.status(500).json({ error: 'Failed to get books' })
    }
  }

  async getById(req: Request, res: Response) {
    try {
      const { id } = req.params
      const book = await this.bookService.findById(id)

      if (!book) {
        return res.status(404).json({ error: 'Book not found' })
      }

      // Increment view count
      await this.bookService.incrementViews(id)

      // Get rating
      const rating = await this.commentService.getBookRating(id)

      res.json({ ...book, rating })
    } catch (error) {
      logger.error('Error getting book:', error)
      res.status(500).json({ error: 'Failed to get book' })
    }
  }

  async search(req: Request, res: Response) {
    try {
      const query = req.query.q as string
      const page = parseInt(req.query.page as string) || 1
      const limit = parseInt(req.query.limit as string) || 20

      if (!query) {
        return res.status(400).json({ error: 'Search query required' })
      }

      const result = await this.bookService.search(query, page, limit)
      res.json(result)
    } catch (error) {
      logger.error('Error searching books:', error)
      res.status(500).json({ error: 'Failed to search books' })
    }
  }

  async getByAuthor(req: Request, res: Response) {
    try {
      const { author } = req.params
      const books = await this.bookService.findByAuthor(author)
      res.json(books)
    } catch (error) {
      logger.error('Error getting books by author:', error)
      res.status(500).json({ error: 'Failed to get books by author' })
    }
  }

  async addComment(req: Request, res: Response) {
    try {
      const { id } = req.params
      const { content, rating } = req.body

      if (!req.user) {
        return res.status(401).json({ error: 'Unauthorized' })
      }

      const comment = await this.commentService.create({
        bookId: id,
        userAddress: req.user.walletAddress,
        content,
        rating,
      })

      res.status(201).json(comment)
    } catch (error) {
      logger.error('Error adding comment:', error)
      res.status(500).json({ error: 'Failed to add comment' })
    }
  }

  async getComments(req: Request, res: Response) {
    try {
      const { id } = req.params
      const comments = await this.commentService.findByBook(id)
      res.json(comments)
    } catch (error) {
      logger.error('Error getting comments:', error)
      res.status(500).json({ error: 'Failed to get comments' })
    }
  }
}
