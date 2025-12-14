import { DataSource } from 'typeorm'
import { logger } from '../config/logger'
import { User } from '../modules/users/entities/user.entity'
import { Book } from '../modules/users/entities/book.entity'
import { Comment } from '../modules/users/entities/comment.entity'

export const AppDataSource = new DataSource({
  type: 'postgres',
  host: process.env.POSTGRES_HOST || 'localhost',
  port: parseInt(process.env.POSTGRES_PORT || '5432'),
  username: process.env.POSTGRES_USER || 'postgres',
  password: process.env.POSTGRES_PASSWORD || 'password',
  database: process.env.POSTGRES_DB || 'depub',
  synchronize: process.env.NODE_ENV === 'development',
  logging: process.env.NODE_ENV === 'development',
  entities: [User, Book, Comment],
  migrations: ['src/database/migrations/**/*.ts'],
  subscribers: [],
})

export const connectPostgres = async () => {
  try {
    await AppDataSource.initialize()
    logger.info('PostgreSQL connected successfully')
  } catch (error) {
    logger.error('Failed to connect to PostgreSQL:', error)
    process.exit(1)
  }
}

export const disconnectPostgres = async () => {
  await AppDataSource.destroy()
  logger.info('PostgreSQL disconnected')
}
