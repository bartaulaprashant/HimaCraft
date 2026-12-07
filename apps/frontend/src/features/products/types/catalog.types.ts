export type CatalogSortBy =
  | 'newest'
  | 'price_asc'
  | 'price_desc'
  | 'name_asc'
  | 'name_desc'

export interface ProductCatalogParams {
  page?: number
  limit?: number
  search?: string
  categoryId?: string
  artisanId?: string
  material?: string
  minPrice?: number
  maxPrice?: number
  sortBy?: CatalogSortBy
}

export interface ProductPagination {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface CatalogProductCategory {
  id: string
  name: string
  slug: string
}

export interface CatalogProductArtisan {
  id: string
  name: string
  slug: string
}

export interface CatalogProductImage {
  id: string
  url: string
  altText: string | null
}

export interface CatalogProductVariant {
  id: string
  name: string
  sku: string
  price: number
  compareAtPrice: number | null
  currency: string
  size: string | null
  color: string | null
  inventory: {
    quantity: number
    reserved: number
  } | null
}

export interface PublicProduct {
  id: string
  categoryId: string
  artisanId: string | null
  name: string
  slug: string
  description: string
  material: string | null
  origin: string
  isFeatured: boolean
  category: CatalogProductCategory
  artisan: CatalogProductArtisan | null
  images: CatalogProductImage[]
  variants: CatalogProductVariant[]
}

export interface ProductCatalogResponse {
  products: PublicProduct[]
  pagination: ProductPagination
}

export interface ProductDetailArtisan extends CatalogProductArtisan {
  bio: string | null
  location: string | null
  imageUrl: string | null
  isVerified: boolean
}

export type ProductDetailVariant = CatalogProductVariant

export interface PublicProductDetail extends Omit<PublicProduct, 'artisan' | 'variants'> {
  artisan: ProductDetailArtisan | null
  variants: ProductDetailVariant[]
}
