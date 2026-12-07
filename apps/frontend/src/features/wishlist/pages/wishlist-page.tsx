import { Link } from 'react-router-dom'

import { useAddCartItem } from '../../cart/hooks/use-cart'
import {
  useRemoveWishlistItem,
  useWishlist,
} from '../hooks/use-wishlist'
import type { WishlistItem } from '../types/wishlist.types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat('en-NP', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0,
  }).format(amount)
}

function WishlistItemCard({
  item,
  onRemove,
  onAddToCart,
  isRemoving,
  isAddingToCart,
  wasAddedToCart,
}: {
  item: WishlistItem
  onRemove: () => void
  onAddToCart: () => void
  isRemoving: boolean
  isAddingToCart: boolean
  wasAddedToCart: boolean
}) {
  const { variant } = item
  const { product } = variant
  const image = product.images[0]

  const isProductActive =
    variant.isActive && product.status === 'ACTIVE'

  const isInStock = item.availableStock > 0
  const canAddToCart = isProductActive && isInStock

  return (
    <article className="flex flex-col gap-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:flex-row">
      <Link
        to={`/products/${product.slug}`}
        className="h-32 w-full shrink-0 overflow-hidden rounded-lg bg-stone-100 sm:w-32"
      >
        {image ? (
          <img
            src={image.url}
            alt={image.altText || product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-stone-400">
            No image
          </div>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <Link
              to={`/products/${product.slug}`}
              className="font-semibold text-stone-900 hover:text-amber-800"
            >
              {product.name}
            </Link>

            <p className="mt-1 text-sm text-stone-500">
              {variant.name}
              {variant.sku && ` · ${variant.sku}`}
            </p>

            {(variant.size || variant.color) && (
              <p className="mt-1 text-xs text-stone-500">
                {[variant.size, variant.color]
                  .filter(Boolean)
                  .join(' / ')}
              </p>
            )}
          </div>

          <div className="text-right">
            <p className="font-semibold text-stone-900">
              {formatPrice(variant.price, variant.currency)}
            </p>

            {variant.compareAtPrice !== null &&
              variant.compareAtPrice > variant.price && (
                <p className="mt-1 text-sm text-stone-400 line-through">
                  {formatPrice(
                    variant.compareAtPrice,
                    variant.currency,
                  )}
                </p>
              )}
          </div>
        </div>

        <div className="mt-3">
          {canAddToCart ? (
            <p className="text-sm text-green-700">
              {item.availableStock} available
            </p>
          ) : (
            <p className="text-sm text-amber-800">
              {!isProductActive
                ? 'This product variant is no longer available.'
                : 'Currently out of stock.'}
            </p>
          )}
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onAddToCart}
            disabled={!canAddToCart || isAddingToCart}
            className="rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            {isAddingToCart
              ? 'Adding...'
              : wasAddedToCart
                ? 'Added to cart'
                : 'Add to cart'}
          </button>

          <button
            type="button"
            onClick={onRemove}
            disabled={isRemoving}
            className="text-sm font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
          >
            {isRemoving ? 'Removing...' : 'Remove'}
          </button>
        </div>
      </div>
    </article>
  )
}

export function WishlistPage() {
  const wishlistQuery = useWishlist()
  const removeMutation = useRemoveWishlistItem()
  const addCartMutation = useAddCartItem()

  const wishlist = wishlistQuery.data
  const items = wishlist?.items ?? []

  if (wishlistQuery.isPending) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center text-stone-500">
        Loading your wishlist...
      </main>
    )
  }

  if (wishlistQuery.isError) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">
          Unable to load your wishlist
        </h1>

        <p className="mt-3 text-sm text-red-700">
          {getErrorMessage(wishlistQuery.error)}
        </p>

        <button
          type="button"
          onClick={() => void wishlistQuery.refetch()}
          className="mt-6 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
        >
          Try again
        </button>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            to="/products"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Continue shopping
          </Link>

          <div className="mt-5">
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
              My wishlist
            </h1>

            <p className="mt-2 text-sm text-stone-600">
              {wishlist?.itemCount ?? 0}{' '}
              {(wishlist?.itemCount ?? 0) === 1 ? 'item' : 'items'} saved
            </p>
          </div>
        </div>

        {items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-stone-900">
              Your wishlist is empty
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Save products you love and come back to them later.
            </p>

            <Link
              to="/products"
              className="mt-6 inline-block rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Browse products
            </Link>
          </div>
        )}

        {items.length > 0 && (
          <section className="space-y-4">
            {items.map((item) => (
              <WishlistItemCard
                key={item.id}
                item={item}
                onRemove={() =>
                  removeMutation.mutate(item.variantId)
                }
                onAddToCart={() =>
                  addCartMutation.mutate({
                    variantId: item.variantId,
                    quantity: 1,
                  })
                }
                isRemoving={
                  removeMutation.isPending &&
                  removeMutation.variables === item.variantId
                }
                isAddingToCart={
                  addCartMutation.isPending &&
                  addCartMutation.variables?.variantId ===
                    item.variantId
                }
                wasAddedToCart={
                  addCartMutation.isSuccess &&
                  addCartMutation.variables?.variantId ===
                    item.variantId
                }
              />
            ))}
          </section>
        )}

        {removeMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(removeMutation.error)}
          </p>
        )}

        {addCartMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(addCartMutation.error)}
          </p>
        )}
      </div>
    </main>
  )
}