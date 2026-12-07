export interface Artisan {
  id: string
  name: string
  slug: string
  bio: string | null
  location: string | null
  imageUrl: string | null
  isVerified: boolean
  isActive: boolean
  createdAt: string
  updatedAt: string
  _count?: {
    products: number
  }
}

export interface CreateArtisanInput {
  name: string
  slug?: string
  bio?: string | null
  location?: string | null
  imageUrl?: string | null
  isVerified?: boolean
  isActive?: boolean
}

export type UpdateArtisanInput = Partial<CreateArtisanInput>