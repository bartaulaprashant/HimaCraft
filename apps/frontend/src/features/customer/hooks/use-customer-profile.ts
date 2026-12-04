import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import { SESSION_QUERY_KEY } from '../../auth/hooks/use-session'
import type { AuthUser } from '../../auth/types/auth.types'
import {
  getCustomerProfile,
  updateCustomerProfile,
} from '../api/customer.api'
import type { UpdateProfileInput } from '../types/customer.types'

export const CUSTOMER_PROFILE_QUERY_KEY = [
  'customer',
  'profile',
] as const

export function useCustomerProfile() {
  return useQuery({
    queryKey: CUSTOMER_PROFILE_QUERY_KEY,
    queryFn: getCustomerProfile,
  })
}

export function useUpdateCustomerProfile() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: UpdateProfileInput) =>
      updateCustomerProfile(input),

    onSuccess: (profile) => {
      queryClient.setQueryData(
        CUSTOMER_PROFILE_QUERY_KEY,
        profile,
      )

      const sessionUser: AuthUser = {
        id: profile.id,
        email: profile.email,
        firstName: profile.firstName,
        lastName: profile.lastName,
        role: profile.role,
      }

      queryClient.setQueryData(
        SESSION_QUERY_KEY,
        sessionUser,
      )
    },
  })
}