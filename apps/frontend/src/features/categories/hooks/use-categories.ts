import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  createCategory,
  deleteCategory,
  getAdminCategories,
  updateCategory,
  getPublicCategories,
  getPublicCategoryBySlug,
} from "../api/category.api";

import type {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "../types/category.types";

export const ADMIN_CATEGORIES_QUERY_KEY = ["categories", "admin"] as const;

export function useAdminCategories() {
  return useQuery({
    queryKey: ADMIN_CATEGORIES_QUERY_KEY,
    queryFn: getAdminCategories,
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: CreateCategoryInput) => createCategory(input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ADMIN_CATEGORIES_QUERY_KEY,
      }),
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      categoryId,
      input,
    }: {
      categoryId: string;
      input: UpdateCategoryInput;
    }) => updateCategory(categoryId, input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ADMIN_CATEGORIES_QUERY_KEY,
      }),
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (categoryId: string) => deleteCategory(categoryId),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ADMIN_CATEGORIES_QUERY_KEY,
      }),
  });
}


export const PUBLIC_CATEGORIES_QUERY_KEY = [
  'categories',
  'public',
] as const

export function usePublicCategories() {
  return useQuery({
    queryKey: PUBLIC_CATEGORIES_QUERY_KEY,
    queryFn: getPublicCategories,
  })
}

export function usePublicCategory(slug: string) {
  return useQuery({
    queryKey: [...PUBLIC_CATEGORIES_QUERY_KEY, 'detail', slug],
    queryFn: () => getPublicCategoryBySlug(slug),
    enabled: Boolean(slug),
  })
}