import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  addWishlistItem,
  getWishlist,
  removeWishlistItem,
} from '../api/wishlist.api'

import type { AddWishlistItemInput } from '../types/wishlist.types'

export const WISHLIST_QUERY_KEY = ['wishlist'] as const

export function useWishlist(enabled = true) {
  return useQuery({
    queryKey: WISHLIST_QUERY_KEY,
    queryFn: getWishlist,
    enabled,
  })
}
export function useAddWishlistItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: AddWishlistItemInput) =>
      addWishlistItem(input),

    onSuccess: (wishlist) => {
      queryClient.setQueryData(WISHLIST_QUERY_KEY, wishlist)
    },
  })
}

export function useRemoveWishlistItem() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variantId: string) =>
      removeWishlistItem(variantId),

    onSuccess: (wishlist) => {
      queryClient.setQueryData(WISHLIST_QUERY_KEY, wishlist)
    },
  })
}