
export interface CartItem {
  id: string
  quantity: number
  availableStock: number
  isAvailable: boolean
  lineTotal: number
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

export interface Cart {
  id: string
  userId: string
  items: CartItem[]
  itemCount: number
  subtotal: number
  updatedAt: string
}

export interface AddCartItemInput {
  variantId: string
  quantity: number
}
