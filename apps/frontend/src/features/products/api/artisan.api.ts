import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type { AdminArtisan } from '../types/product.types'

export async function getAdminArtisans(): Promise<AdminArtisan[]> {
  const { data } = await api.get<
    ApiResponse<{ artisans: AdminArtisan[] }>
  >('/artisans')

  return data.data.artisans
}