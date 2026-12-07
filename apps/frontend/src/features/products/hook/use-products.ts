import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createProduct,
  getAdminProducts,
  getAdminProductById,
  updateProduct,
} from '../api/product.api'

import type {
  AdminProductListParams,
  CreateProductInput,
} from '../types/product.types'

export const ADMIN_PRODUCTS_QUERY_KEY = ['products', 'admin'] as const

export function useAdminProducts(params: AdminProductListParams) {
  return useQuery({
    queryKey: [...ADMIN_PRODUCTS_QUERY_KEY, params],
    queryFn: () => getAdminProducts(params),
  })
}

export function useCreateProduct() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateProductInput) => createProduct(input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ADMIN_PRODUCTS_QUERY_KEY,
      }),
  })
}


export function useAdminProduct(productId: string) {
  return useQuery({
    queryKey: [...ADMIN_PRODUCTS_QUERY_KEY, 'detail', productId],
    queryFn: () => getAdminProductById(productId),
    enabled: Boolean(productId),
  })
}

export function useUpdateProduct(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateProductInput) =>
      updateProduct(productId, input),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ADMIN_PRODUCTS_QUERY_KEY,
        }),
        queryClient.invalidateQueries({
          queryKey: [
            ...ADMIN_PRODUCTS_QUERY_KEY,
            'detail',
            productId,
          ],
        }),
      ])
    },
  })
}
