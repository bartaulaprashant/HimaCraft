
import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'

import {
  deleteProductImage,
  getProductImages,
  setPrimaryProductImage,
  updateProductImage,
  uploadProductImage,
} from '../api/image.api'

import type {
  UpdateProductImageInput,
  UploadProductImageInput,
} from '../types/product.types'

export const productImagesQueryKey = (productId: string) =>
  ['products', productId, 'images'] as const

export function useProductImages(productId: string) {
  return useQuery({
    queryKey: productImagesQueryKey(productId),
    queryFn: () => getProductImages(productId),
    enabled: Boolean(productId),
  })
}

function useInvalidateProductImages(productId: string) {
  const queryClient = useQueryClient()

  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: productImagesQueryKey(productId),
      }),
      queryClient.invalidateQueries({
        queryKey: ['products'],
      }),
    ])
  }
}

export function useUploadProductImage(productId: string) {
  const invalidate = useInvalidateProductImages(productId)

  return useMutation({
    mutationFn: (input: UploadProductImageInput) =>
      uploadProductImage(productId, input),
    onSuccess: invalidate,
  })
}

export function useUpdateProductImage(productId: string) {
  const invalidate = useInvalidateProductImages(productId)

  return useMutation({
    mutationFn: ({
      imageId,
      input,
    }: {
      imageId: string
      input: UpdateProductImageInput
    }) => updateProductImage(productId, imageId, input),
    onSuccess: invalidate,
  })
}

export function useSetPrimaryProductImage(productId: string) {
  const invalidate = useInvalidateProductImages(productId)

  return useMutation({
    mutationFn: (imageId: string) =>
      setPrimaryProductImage(productId, imageId),
    onSuccess: invalidate,
  })
}

export function useDeleteProductImage(productId: string) {
  const invalidate = useInvalidateProductImages(productId)

  return useMutation({
    mutationFn: (imageId: string) =>
      deleteProductImage(productId, imageId),
    onSuccess: invalidate,
  })
}
