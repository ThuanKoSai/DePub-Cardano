export interface CreateCommentDto {
  bookId: string
  userAddress: string
  content: string
  rating?: number
}
