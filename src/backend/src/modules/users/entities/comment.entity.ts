import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn, ManyToOne, JoinColumn } from 'typeorm'
import { User } from './user.entity'
import { Book } from './book.entity'

@Entity('comments')
export class Comment {
  @PrimaryGeneratedColumn('uuid')
  id: string

  @Column()
  bookId: string

  @Column()
  userAddress: string

  @Column('text')
  content: string

  @Column({ default: 0 })
  rating: number // 1-5 stars

  @ManyToOne(() => Book, book => book.comments)
  @JoinColumn({ name: 'bookId' })
  book: Book

  @ManyToOne(() => User, user => user.comments)
  @JoinColumn({ name: 'userAddress' })
  user: User

  @CreateDateColumn()
  createdAt: Date
}
