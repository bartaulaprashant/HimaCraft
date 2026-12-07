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

export interface ProductVariantInventory {
  id: string
  variantId: string
  quantity: number
  reserved: number
  updatedAt: string
}

export interface ProductVariant {
  id: string
  productId: string
  sku: string
  name: string
  size: string | null
  color: string | null
  price: number
  compareAtPrice: number | null
  currency: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  inventory: ProductVariantInventory | null
}

export interface CreateVariantInput {
  sku: string
  name: string
  size?: string | null
  color?: string | null
  price: number
  compareAtPrice?: number | null
  currency?: string
}

export interface UpdateVariantInput {
  sku?: string
  name?: string
  size?: string | null
  color?: string | null
  price?: number
  compareAtPrice?: number | null
  currency?: string
  isActive?: boolean
}


export interface ProductImage {
  id: string
  productId: string
  url: string
  publicId: string
  altText: string | null
  sortOrder: number
  isPrimary: boolean
}

export interface UploadProductImageInput {
  file: File
  altText?: string
  sortOrder?: number
  isPrimary?: boolean
}

export interface UpdateProductImageInput {
  altText?: string | null
  sortOrder?: number
}
