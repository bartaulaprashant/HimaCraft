
import {
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query'

import {
  getPublicProductBySlug,
  getPublicProducts,
} from '../api/catalog.api'
import type { ProductCatalogParams } from '../types/catalog.types'

export const PUBLIC_PRODUCTS_QUERY_KEY = [
  'products',
  'public',
] as const

export const publicProductDetailQueryKey = (slug: string) =>
  [...PUBLIC_PRODUCTS_QUERY_KEY, 'detail', slug] as const

export function usePublicProducts(
  params: ProductCatalogParams = {},
  enabled = true,
) {
  return useQuery({
    queryKey: [...PUBLIC_PRODUCTS_QUERY_KEY, params],
    queryFn: () => getPublicProducts(params),
    placeholderData: keepPreviousData,
    enabled,
  })
}

export function usePublicProduct(slug: string) {
  return useQuery({
    queryKey: publicProductDetailQueryKey(slug),
    queryFn: () => getPublicProductBySlug(slug),
    enabled: Boolean(slug),
    retry: false,
  })
}
