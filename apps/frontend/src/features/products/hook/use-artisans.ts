import { useQuery } from '@tanstack/react-query'
import { getAdminArtisans } from '../api/artisan.api'

export const ADMIN_ARTISANS_QUERY_KEY = ['artisans', 'admin'] as const

export function useAdminArtisans() {
  return useQuery({
    queryKey: ADMIN_ARTISANS_QUERY_KEY,
    queryFn: getAdminArtisans,
  })
}