import type { AuthUser } from '../../auth/types/auth.types'

export interface CustomerProfile extends AuthUser {
  phone: string | null
  emailVerifiedAt: string | null
  createdAt: string
}

export interface CustomerProfileResponse {
  user: CustomerProfile
}

export interface UpdateProfileInput {
  firstName?: string
  lastName?: string
  phone?: string | null
}