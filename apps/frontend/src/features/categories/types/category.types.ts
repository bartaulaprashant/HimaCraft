export interface CategoryParent {
  id: string
  name: string
  slug: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  imageUrl: string | null
  parentId: string | null
  sortOrder: number
  isActive: boolean
  createdAt: string
  updatedAt: string
  parent?: CategoryParent | null
  _count?: {
    products: number
    children: number
  }
  children?: CategoryChild[]
}

export interface CreateCategoryInput {
  name: string
  slug?: string
  description?: string | null
  imageUrl?: string | null
  parentId?: string | null
  sortOrder?: number
  isActive?: boolean
}

export type UpdateCategoryInput = Partial<CreateCategoryInput>

export interface CategoryDeleteResponse {
  id: string
}
export interface CategoryChild {
  id: string
  name: string
  slug: string
  imageUrl: string | null
}