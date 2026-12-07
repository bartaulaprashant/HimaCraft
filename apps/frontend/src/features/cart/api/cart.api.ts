
import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type { AddCartItemInput, Cart } from '../types/cart.types'

export async function addCartItem(
  input: AddCartItemInput,
): Promise<Cart> {
  const { data } = await api.post<
    ApiResponse<{ cart: Cart }>
  >('/cart/items', input)

  return data.data.cart
}
