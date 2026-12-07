
import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  ProductCatalogParams,
  ProductCatalogResponse,
  PublicProductDetail,
} from '../types/catalog.types'

export async function getPublicProducts(
  params: ProductCatalogParams = {},
): Promise<ProductCatalogResponse> {
  const { data } = await api.get<
    ApiResponse<ProductCatalogResponse>
  >('/products', {
    params,
  })

  return data.data
}

export async function getPublicProductBySlug(
  slug: string,
): Promise<PublicProductDetail> {
  const { data } = await api.get<
    ApiResponse<{ product: PublicProductDetail }>
  >(`/products/slug/${encodeURIComponent(slug)}`)

  return data.data.product
}
