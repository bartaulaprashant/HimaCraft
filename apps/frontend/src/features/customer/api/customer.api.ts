import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  CustomerProfile,
  CustomerProfileResponse,
  UpdateProfileInput,
} from '../types/customer.types'

export async function getCustomerProfile(): Promise<CustomerProfile> {
  const { data } = await api.get<ApiResponse<CustomerProfileResponse>>(
    '/customers/me',
  )

  return data.data.user
}

export async function updateCustomerProfile(
  input: UpdateProfileInput,
): Promise<CustomerProfile> {
  const { data } = await api.patch<ApiResponse<CustomerProfileResponse>>(
    '/customers/me',
    input,
  )

  return data.data.user
}