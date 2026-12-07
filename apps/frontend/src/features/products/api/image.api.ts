
import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'

import type {
  ProductImage,
  UpdateProductImageInput,
  UploadProductImageInput,
} from '../types/product.types'

export async function getProductImages(
  productId: string,
): Promise<ProductImage[]> {
  const { data } = await api.get<
    ApiResponse<{ images: ProductImage[] }>
  >(`/products/${productId}/images`)

  return data.data.images
}

export async function uploadProductImage(
  productId: string,
  input: UploadProductImageInput,
): Promise<ProductImage> {
  const formData = new FormData()

  formData.append('image', input.file)

  if (input.altText !== undefined) {
    formData.append('altText', input.altText)
  }

  if (input.sortOrder !== undefined) {
    formData.append('sortOrder', String(input.sortOrder))
  }

  if (input.isPrimary !== undefined) {
    formData.append('isPrimary', String(input.isPrimary))
  }

  const { data } = await api.post<
    ApiResponse<{ image: ProductImage }>
  >(`/products/${productId}/images`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })

  return data.data.image
}

export async function updateProductImage(
  productId: string,
  imageId: string,
  input: UpdateProductImageInput,
): Promise<ProductImage> {
  const { data } = await api.patch<
    ApiResponse<{ image: ProductImage }>
  >(`/products/${productId}/images/${imageId}`, input)

  return data.data.image
}

export async function setPrimaryProductImage(
  productId: string,
  imageId: string,
): Promise<ProductImage> {
  const { data } = await api.patch<
    ApiResponse<{ image: ProductImage }>
  >(`/products/${productId}/images/${imageId}/primary`)

  return data.data.image
}

export async function deleteProductImage(
  productId: string,
  imageId: string,
): Promise<{ id: string; deleted: boolean }> {
  const { data } = await api.delete<
    ApiResponse<{ id: string; deleted: boolean }>
  >(`/products/${productId}/images/${imageId}`)

  return data.data
}
