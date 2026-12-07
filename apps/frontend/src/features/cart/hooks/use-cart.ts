
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { addCartItem } from '../api/cart.api'
import type { AddCartItemInput } from '../types/cart.types'

export const CART_QUERY_KEY = ['cart'] as const

export function useAddCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: AddCartItemInput) => addCartItem(input),
    onSuccess: (cart) => {
      queryClient.setQueryData(CART_QUERY_KEY, cart)
    },
  })
}
