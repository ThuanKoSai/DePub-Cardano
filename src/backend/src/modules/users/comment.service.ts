import { AppDataSource } from '../../database'
import { Comment } from './entities/comment.entity'
import { CreateCommentDto } from './dto/create-comment.dto'
import { logger } from '../../config/logger'

export class CommentService {
  private commentRepository = AppDataSource.getRepository(Comment)

  async create(createCommentDto: CreateCommentDto): Promise<Comment> {
    try {
      const comment = this.commentRepository.create(createCommentDto)
      return await this.commentRepository.save(comment)
    } catch (error) {
      logger.error('Error creating comment:', error)
      throw error
    }
  }

  async findByBook(bookId: string): Promise<Comment[]> {
    try {
      return await this.commentRepository.find({
        where: { bookId },
        relations: ['user'],
        order: { createdAt: 'DESC' },
      })
    } catch (error) {
      logger.error('Error finding comments:', error)
      return []
    }
  }

  async findByUser(userAddress: string): Promise<Comment[]> {
    try {
      return await this.commentRepository.find({
        where: { userAddress },
        relations: ['book'],
        order: { createdAt: 'DESC' },
      })
    } catch (error) {
      logger.error('Error finding user comments:', error)
      return []
    }
  }

  async delete(id: string, userAddress: string): Promise<boolean> {
    try {
      const result = await this.commentRepository.delete({ id, userAddress })
      return result.affected ? result.affected > 0 : false
    } catch (error) {
      logger.error('Error deleting comment:', error)
      return false
    }
  }

  async getBookRating(bookId: string): Promise<{ average: number; count: number }> {
    try {
      const comments = await this.commentRepository.find({
        where: { bookId },
        select: ['rating'],
      })

      const ratings = comments.filter(c => c.rating > 0).map(c => c.rating)

      if (ratings.length === 0) {
        return { average: 0, count: 0 }
      }

      const average = ratings.reduce((sum, r) => sum + r, 0) / ratings.length

      return {
        average: Math.round(average * 10) / 10,
        count: ratings.length,
      }
    } catch (error) {
      logger.error('Error calculating book rating:', error)
      return { average: 0, count: 0 }
    }
  }
}
