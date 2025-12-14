export interface CreateUserDto {
  walletAddress: string
  displayName?: string
  bio?: string
  avatarUrl?: string
  email?: string
}

export interface UpdateUserDto {
  displayName?: string
  bio?: string
  avatarUrl?: string
  email?: string
  emailNotifications?: boolean
}
