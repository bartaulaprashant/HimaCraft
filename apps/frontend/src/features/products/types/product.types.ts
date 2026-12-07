export type ProductStatus = 'DRAFT' | 'ACTIVE' | 'ARCHIVED'

export type ProductSortBy =
  | 'newest'
  | 'name_asc'
  | 'name_desc'

export interface ProductCategory {
  id: string
  name: string
  slug: string
}

export interface ProductArtisan {
  id: string
  name: string
  slug: string
}

export interface ProductPrimaryImage {
  id: string
  url: string
  altText: string | null
}

export interface Product {
  id: string
  categoryId: string
  artisanId: string | null
  name: string
  slug: string
  description: string
  material: string | null
  origin: string
  careInstructions: string | null
  status: ProductStatus
  isFeatured: boolean
  createdAt: string
  updatedAt: string

  category: ProductCategory
  artisan: ProductArtisan | null
  images: ProductPrimaryImage[]

  _count: {
    variants: number
    images: number
  }
}

export interface ProductPagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface AdminProductListParams {
  page: number
  limit: number
  search?: string
  status?: ProductStatus
  sortBy: ProductSortBy
}

export interface AdminProductListResponse {
  products: Product[]
  pagination: ProductPagination
}
export interface CreateProductInput {
  categoryId: string
  artisanId?: string | null
  name: string
  slug?: string
  description: string
  material?: string | null
  origin?: string
  careInstructions?: string | null
  status?: ProductStatus
  isFeatured?: boolean
}

export type CreatedProduct = Omit<Product, 'images' | '_count'>

export interface AdminArtisan {
  id: string
  name: string
  slug: string
}