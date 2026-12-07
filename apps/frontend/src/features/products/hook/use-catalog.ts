import {
  keepPreviousData,
  useQuery,
} from '@tanstack/react-query'

import { getPublicProducts } from '../api/catalog.api'
import type { ProductCatalogParams } from '../types/catalog.types'

export const PUBLIC_PRODUCTS_QUERY_KEY = [
  'products',
  'public',
] as const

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