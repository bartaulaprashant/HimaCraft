export type UserRole = 'CUSTOMER' | 'STAFF' | 'ADMIN'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: UserRole
}

export interface ApiResponse<T> {
  success: boolean
  message?: string
  data: T
}

export interface AuthUserResponse {
  user: AuthUser
}

export interface MessageResponse {
  success: boolean
  message: string
}
