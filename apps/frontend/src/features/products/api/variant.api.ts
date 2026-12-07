import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'

import type {
  CreateVariantInput,
  ProductVariant,
  UpdateVariantInput,
} from '../types/product.types'

export async function getProductVariants(
  productId: string,
): Promise<ProductVariant[]> {
  const { data } = await api.get<
    ApiResponse<{ variants: ProductVariant[] }>
  >(`/products/${productId}/variants`)

  return data.data.variants
}

export async function createProductVariant(
  productId: string,
  input: CreateVariantInput,
): Promise<ProductVariant> {
  const { data } = await api.post<
    ApiResponse<{ variant: ProductVariant }>
  >(`/products/${productId}/variants`, input)

  return data.data.variant
}

export async function updateProductVariant(
  productId: string,
  variantId: string,
  input: UpdateVariantInput,
): Promise<ProductVariant> {
  const { data } = await api.patch<
    ApiResponse<{ variant: ProductVariant }>
  >(`/products/${productId}/variants/${variantId}`, input)

  return data.data.variant
}

export async function deactivateProductVariant(
  productId: string,
  variantId: string,
) {
  const { data } = await api.delete<
    ApiResponse<{
      variant: Pick<
        ProductVariant,
        'id' | 'productId' | 'sku' | 'isActive'
      >
    }>
  >(`/products/${productId}/variants/${variantId}`)

  return data.data.variant
}