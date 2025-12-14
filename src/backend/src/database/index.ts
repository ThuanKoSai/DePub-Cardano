import { connectMongoDB, disconnectMongoDB } from './mongodb'
import { connectPostgres, disconnectPostgres } from './postgres'

// Choose database based on environment variable
const DB_TYPE = process.env.DB_TYPE || 'mongodb' // 'mongodb' or 'postgres'

export const connectDatabase = async () => {
  if (DB_TYPE === 'postgres') {
    await connectPostgres()
  } else {
    await connectMongoDB()
  }
}

export const disconnectDatabase = async () => {
  if (DB_TYPE === 'postgres') {
    await disconnectPostgres()
  } else {
    await disconnectMongoDB()
  }
}

export { AppDataSource } from './postgres'
