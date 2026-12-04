import { useQuery, useQueryClient } from '@tanstack/react-query'
import { ApiError } from '../../../lib/api/errors'
import { getCurrentUser } from '../api/auth.api'
import type { AuthUser } from '../types/auth.types'

export const SESSION_QUERY_KEY = ['auth', 'current-user'] as const

export function useSession() {
  const query = useQuery({
  queryKey: SESSION_QUERY_KEY,
  queryFn: getCurrentUser,

  retry: false,
  retryOnMount: false,

  refetchOnWindowFocus: false,
  refetchOnReconnect: false,
})

  let status: 'checking' | 'authenticated' | 'unauthenticated' | 'error'

  if (query.isPending) {
    status = 'checking'
  } else if (query.data) {
    status = 'authenticated'
  } else if (query.error instanceof ApiError && query.error.status === 401) {
    status = 'unauthenticated'
  } else {
    status = 'error'
  }

  return {
    user: query.data ?? null,
    status,
    isAuthenticated: status === 'authenticated',
    isLoading: query.isPending,
    error: query.error,
  }
}

export function useSessionActions() {
  const queryClient = useQueryClient()

  return {
    setUser(user: AuthUser) {
      queryClient.setQueryData(SESSION_QUERY_KEY, user)
    },

    async refreshUser() {
      await queryClient.invalidateQueries({
        queryKey: SESSION_QUERY_KEY,
      })
    },

    clearUser() {
      queryClient.removeQueries({
        queryKey: SESSION_QUERY_KEY,
      })
    },
  }
}
