export interface WishlistItem {
  id: string
  userId: string
  variantId: string
  createdAt: string
  availableStock: number
  variant: {
    id: string
    name: string
    sku: string
    price: number
    compareAtPrice: number | null
    currency: string
    size: string | null
    color: string | null
    isActive: boolean
    inventory: {
      quantity: number
      reserved: number
    } | null
    product: {
      id: string
      name: string
      slug: string
      status: string
      images: {
        url: string
        altText: string | null
      }[]
    }
  }
}

export interface Wishlist {
  items: WishlistItem[]
  itemCount: number
}

export interface AddWishlistItemInput {
  variantId: string
}