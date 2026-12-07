import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  AddWishlistItemInput,
  Wishlist,
} from '../types/wishlist.types'

export async function getWishlist(): Promise<Wishlist> {
  const { data } = await api.get<
    ApiResponse<{ wishlist: Wishlist }>
  >('/wishlist')

  return data.data.wishlist
}

export async function addWishlistItem(
  input: AddWishlistItemInput,
): Promise<Wishlist> {
  const { data } = await api.post<
    ApiResponse<{ wishlist: Wishlist }>
  >('/wishlist/items', input)

  return data.data.wishlist
}

export async function removeWishlistItem(
  variantId: string,
): Promise<Wishlist> {
  const { data } = await api.delete<
    ApiResponse<{ wishlist: Wishlist }>
  >(`/wishlist/items/${variantId}`)

  return data.data.wishlist
}