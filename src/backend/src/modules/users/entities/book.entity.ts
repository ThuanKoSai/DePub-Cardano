import { Entity, Column, PrimaryColumn, CreateDateColumn, OneToMany } from 'typeorm'
import { Comment } from './comment.entity'

@Entity('books')
export class Book {
  @PrimaryColumn()
  id: string // policyId.assetName

  @Column()
  policyId: string

  @Column()
  assetName: string

  @Column()
  title: string

  @Column()
  author: string // Wallet address

  @Column({ nullable: true })
  description?: string

  @Column()
  ipfsHash: string // Content IPFS hash

  @Column({ nullable: true })
  coverImageHash?: string

  @Column('decimal', { precision: 10, scale: 2 })
  price: number

  @Column('int')
  royaltyPercent: number

  @Column()
  txHash: string // Minting transaction hash

  @Column('json', { nullable: true })
  metadata?: any

  @Column({ default: 0 })
  views: number

  @Column({ default: 0 })
  purchases: number

  @OneToMany(() => Comment, comment => comment.book)
  comments: Comment[]

  @CreateDateColumn()
  createdAt: Date
}
