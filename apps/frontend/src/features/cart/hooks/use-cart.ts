
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../api/cart.api'

import type { AddCartItemInput } from '../types/cart.types'

export const CART_QUERY_KEY = ['cart'] as const

export function useCart() {
  return useQuery({
    queryKey: CART_QUERY_KEY,
    queryFn: getCart,
  })
}

export function useAddCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: AddCartItemInput) => addCartItem(input),

    onSuccess: (cart) => {
      queryClient.setQueryData(CART_QUERY_KEY, cart)
    },
  })
}

export function useUpdateCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      itemId,
      quantity,
    }: {
      itemId: string
      quantity: number
    }) => updateCartItem(itemId, quantity),

    onSuccess: (cart) => {
      queryClient.setQueryData(CART_QUERY_KEY, cart)
    },
  })
}

export function useRemoveCartItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (itemId: string) => removeCartItem(itemId),

    onSuccess: (cart) => {
      queryClient.setQueryData(CART_QUERY_KEY, cart)
    },
  })
}

export function useClearCart() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: clearCart,

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CART_QUERY_KEY,
      })
    },
  })
}
