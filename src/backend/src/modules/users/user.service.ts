import { AppDataSource } from '../../database'
import { User } from './entities/user.entity'
import { CreateUserDto, UpdateUserDto } from './dto/create-user.dto'
import { logger } from '../../config/logger'

export class UserService {
  private userRepository = AppDataSource.getRepository(User)

  async findByAddress(walletAddress: string): Promise<User | null> {
    try {
      return await this.userRepository.findOne({ where: { walletAddress } })
    } catch (error) {
      logger.error('Error finding user:', error)
      return null
    }
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    try {
      const user = this.userRepository.create(createUserDto)
      return await this.userRepository.save(user)
    } catch (error) {
      logger.error('Error creating user:', error)
      throw error
    }
  }

  async update(walletAddress: string, updateUserDto: UpdateUserDto): Promise<User | null> {
    try {
      await this.userRepository.update({ walletAddress }, updateUserDto)
      return await this.findByAddress(walletAddress)
    } catch (error) {
      logger.error('Error updating user:', error)
      throw error
    }
  }

  async addOwnedBook(walletAddress: string, bookId: string): Promise<void> {
    try {
      const user = await this.findByAddress(walletAddress)
      if (user) {
        if (!user.ownedBooks.includes(bookId)) {
          user.ownedBooks.push(bookId)
          await this.userRepository.save(user)
        }
      }
    } catch (error) {
      logger.error('Error adding owned book:', error)
    }
  }

  async addBookmark(walletAddress: string, bookId: string): Promise<void> {
    try {
      const user = await this.findByAddress(walletAddress)
      if (user) {
        if (!user.bookmarks.includes(bookId)) {
          user.bookmarks.push(bookId)
          await this.userRepository.save(user)
        }
      }
    } catch (error) {
      logger.error('Error adding bookmark:', error)
    }
  }

  async removeBookmark(walletAddress: string, bookId: string): Promise<void> {
    try {
      const user = await this.findByAddress(walletAddress)
      if (user) {
        user.bookmarks = user.bookmarks.filter(id => id !== bookId)
        await this.userRepository.save(user)
      }
    } catch (error) {
      logger.error('Error removing bookmark:', error)
    }
  }

  async getOwnedBooks(walletAddress: string): Promise<string[]> {
    const user = await this.findByAddress(walletAddress)
    return user?.ownedBooks || []
  }
}
