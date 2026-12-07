
import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type { AddCartItemInput, Cart } from '../types/cart.types'

export async function getCart(): Promise<Cart> {
  const { data } = await api.get<
    ApiResponse<{ cart: Cart }>
  >('/cart')

  return data.data.cart
}

export async function addCartItem(
  input: AddCartItemInput,
): Promise<Cart> {
  const { data } = await api.post<
    ApiResponse<{ cart: Cart }>
  >('/cart/items', input)

  return data.data.cart
}

export async function updateCartItem(
  itemId: string,
  quantity: number,
): Promise<Cart> {
  const { data } = await api.patch<
    ApiResponse<{ cart: Cart }>
  >(`/cart/items/${itemId}`, { quantity })

  return data.data.cart
}

export async function removeCartItem(
  itemId: string,
): Promise<Cart> {
  const { data } = await api.delete<
    ApiResponse<{ cart: Cart }>
  >(`/cart/items/${itemId}`)

  return data.data.cart
}

export async function clearCart(): Promise<{ deleted: number }> {
  const { data } = await api.delete<
    ApiResponse<{ deleted: number }>
  >('/cart')

  return data.data
}
