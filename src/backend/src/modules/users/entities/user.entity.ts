import { Entity, Column, PrimaryColumn, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm'
import { Comment } from './comment.entity'

@Entity('users')
export class User {
  @PrimaryColumn()
  walletAddress: string

  @Column({ nullable: true })
  displayName?: string

  @Column({ nullable: true })
  bio?: string

  @Column({ nullable: true })
  avatarUrl?: string

  @Column({ nullable: true })
  email?: string

  @Column({ default: false })
  emailNotifications: boolean

  @Column('simple-array', { default: '' })
  ownedBooks: string[] // Array of book IDs (policyId.assetName)

  @Column('simple-array', { default: '' })
  bookmarks: string[] // Array of bookmarked book IDs

  @OneToMany(() => Comment, comment => comment.user)
  comments: Comment[]

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
