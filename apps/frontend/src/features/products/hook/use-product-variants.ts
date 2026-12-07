import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  createProductVariant,
  deactivateProductVariant,
  getProductVariants,
  updateProductVariant,
} from '../api/variant.api'

import type {
  CreateVariantInput,
  UpdateVariantInput,
} from '../types/product.types'

export const productVariantsQueryKey = (productId: string) =>
  ['products', productId, 'variants'] as const

export function useProductVariants(productId: string) {
  return useQuery({
    queryKey: productVariantsQueryKey(productId),
    queryFn: () => getProductVariants(productId),
    enabled: Boolean(productId),
  })
}

export function useCreateProductVariant(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateVariantInput) =>
      createProductVariant(productId, input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: productVariantsQueryKey(productId),
      }),
  })
}

export function useUpdateProductVariant(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      variantId,
      input,
    }: {
      variantId: string
      input: UpdateVariantInput
    }) => updateProductVariant(productId, variantId, input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: productVariantsQueryKey(productId),
      }),
  })
}

export function useDeactivateProductVariant(productId: string) {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (variantId: string) =>
      deactivateProductVariant(productId, variantId),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: productVariantsQueryKey(productId),
      }),
  })
}