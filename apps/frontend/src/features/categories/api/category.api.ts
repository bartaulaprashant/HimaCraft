import { api } from '../../../lib/api/client'
import type { ApiResponse } from '../../auth/types/auth.types'
import type {
  Category,
  CategoryDeleteResponse,
  CreateCategoryInput,
  UpdateCategoryInput,
} from '../types/category.types'

export async function getAdminCategories(): Promise<Category[]> {
  const { data } = await api.get<
    ApiResponse<{ categories: Category[] }>
  >('/categories/admin')

  return data.data.categories
}

export async function createCategory(
  input: CreateCategoryInput,
): Promise<Category> {
  const { data } = await api.post<
    ApiResponse<{ category: Category }>
  >('/categories', input)

  return data.data.category
}

export async function updateCategory(
  categoryId: string,
  input: UpdateCategoryInput,
): Promise<Category> {
  const { data } = await api.patch<
    ApiResponse<{ category: Category }>
  >(`/categories/${categoryId}`, input)

  return data.data.category
}

export async function deleteCategory(
  categoryId: string,
): Promise<CategoryDeleteResponse> {
  const { data } = await api.delete<
    ApiResponse<CategoryDeleteResponse>
  >(`/categories/${categoryId}`)

  return data.data
}

export async function getPublicCategories(): Promise<Category[]> {
  const { data } = await api.get<
    ApiResponse<{ categories: Category[] }>
  >('/categories')

  return data.data.categories
}

export async function getPublicCategoryBySlug(
  slug: string,
): Promise<Category> {
  const { data } = await api.get<
    ApiResponse<{ category: Category }>
  >(`/categories/${slug}`)

  return data.data.category
}