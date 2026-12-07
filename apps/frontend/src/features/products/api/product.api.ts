import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  AdminProductListParams,
  AdminProductListResponse,
  CreateProductInput,
  CreatedProduct,
} from '../types/product.types'

export async function getAdminProducts(
  params: AdminProductListParams,
): Promise<AdminProductListResponse> {
  const { data } = await api.get<
    ApiResponse<AdminProductListResponse>
  >('/products/admin', {
    params,
  })

  return data.data
}

export async function createProduct(
  input: CreateProductInput,
): Promise<CreatedProduct> {
  const { data } = await api.post<
    ApiResponse<{ product: CreatedProduct }>
  >('/products', input)

  return data.data.product
}


export async function getAdminProductById(
  productId: string,
): Promise<CreatedProduct> {
  const { data } = await api.get<
    ApiResponse<{ product: CreatedProduct }>
  >(`/products/${productId}`)

  return data.data.product
}

export async function updateProduct(
  productId: string,
  input: CreateProductInput,
): Promise<CreatedProduct> {
  const { data } = await api.patch<
    ApiResponse<{ product: CreatedProduct }>
  >(`/products/${productId}`, input)

  return data.data.product
}
