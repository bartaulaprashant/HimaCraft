import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  Artisan,
  CreateArtisanInput,
  UpdateArtisanInput,
} from '../types/artisan.types'

export async function getArtisans(): Promise<Artisan[]> {
  const { data } = await api.get<
    ApiResponse<{ artisans: Artisan[] }>
  >('/artisans')

  return data.data.artisans
}

export async function createArtisan(
  input: CreateArtisanInput,
): Promise<Artisan> {
  const { data } = await api.post<
    ApiResponse<{ artisan: Artisan }>
  >('/artisans', input)

  return data.data.artisan
}

export async function updateArtisan(
  artisanId: string,
  input: UpdateArtisanInput,
): Promise<Artisan> {
  const { data } = await api.patch<
    ApiResponse<{ artisan: Artisan }>
  >(`/artisans/${artisanId}`, input)

  return data.data.artisan
}

export async function deactivateArtisan(
  artisanId: string,
): Promise<Pick<Artisan, 'id' | 'isActive'>> {
  const { data } = await api.delete<
    ApiResponse<{ artisan: Pick<Artisan, 'id' | 'isActive'> }>
  >(`/artisans/${artisanId}`)

  return data.data.artisan
}