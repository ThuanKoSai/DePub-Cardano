import { Request, Response } from 'express'
import { UserService } from './user.service'
import { BookService } from './book.service'
import { logger } from '../../config/logger'

export class UserController {
  private userService: UserService
  private bookService: BookService

  constructor() {
    this.userService = new UserService()
    this.bookService = new BookService()
  }

  async getProfile(req: Request, res: Response) {
    try {
      const { address } = req.params
      const user = await this.userService.findByAddress(address)

      if (!user) {
        return res.status(404).json({ error: 'User not found' })
      }

      res.json(user)
    } catch (error) {
      logger.error('Error getting profile:', error)
      res.status(500).json({ error: 'Failed to get profile' })
    }
  }

  async updateProfile(req: Request, res: Response) {
    try {
      const { address } = req.params
      const updateData = req.body

      // Verify user is updating their own profile
      if (req.user?.walletAddress !== address) {
        return res.status(403).json({ error: 'Unauthorized' })
      }

      const user = await this.userService.update(address, updateData)
      res.json(user)
    } catch (error) {
      logger.error('Error updating profile:', error)
      res.status(500).json({ error: 'Failed to update profile' })
    }
  }

  async getOwnedBooks(req: Request, res: Response) {
    try {
      const { address } = req.params
      const bookIds = await this.userService.getOwnedBooks(address)

      // Fetch full book details
      const books = await Promise.all(
        bookIds.map(id => this.bookService.findById(id))
      )

      res.json(books.filter(book => book !== null))
    } catch (error) {
      logger.error('Error getting owned books:', error)
      res.status(500).json({ error: 'Failed to get owned books' })
    }
  }

  async addBookmark(req: Request, res: Response) {
    try {
      const { address } = req.params
      const { bookId } = req.body

      if (req.user?.walletAddress !== address) {
        return res.status(403).json({ error: 'Unauthorized' })
      }

      await this.userService.addBookmark(address, bookId)
      res.json({ message: 'Bookmark added' })
    } catch (error) {
      logger.error('Error adding bookmark:', error)
      res.status(500).json({ error: 'Failed to add bookmark' })
    }
  }

  async removeBookmark(req: Request, res: Response) {
    try {
      const { address, bookId } = req.params

      if (req.user?.walletAddress !== address) {
        return res.status(403).json({ error: 'Unauthorized' })
      }

      await this.userService.removeBookmark(address, bookId)
      res.json({ message: 'Bookmark removed' })
    } catch (error) {
      logger.error('Error removing bookmark:', error)
      res.status(500).json({ error: 'Failed to remove bookmark' })
    }
  }
}
