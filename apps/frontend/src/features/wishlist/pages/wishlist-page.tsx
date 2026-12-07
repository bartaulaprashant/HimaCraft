
import { Link } from 'react-router-dom'
import {
  HiArrowLeft,
  HiArrowUpRight,
  HiHeart,
  HiOutlineShoppingBag,
  HiTrash,
} from 'react-icons/hi2'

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
    <article className="group overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_4px_20px_rgba(41,40,32,0.035)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_35px_rgba(41,40,32,0.09)]">
      <div className="relative overflow-hidden bg-cream">
        <Link
          to={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="block aspect-[5/4] overflow-hidden"
        >
          {image ? (
            <img
              src={image.url}
              alt={image.altText || product.name}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-cream text-sm text-muted">
              Image coming soon
            </div>
          )}
        </Link>

        <div className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/90 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-earth-700 backdrop-blur-sm">
          Saved item
        </div>

        <button
          type="button"
          onClick={onRemove}
          disabled={isRemoving}
          aria-label={`Remove ${product.name} from wishlist`}
          title="Remove from wishlist"
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-earth-700 shadow-sm transition hover:bg-white hover:text-red-700 disabled:opacity-50"
        >
          {isRemoving ? (
            <span className="text-xs">...</span>
          ) : (
            <HiHeart className="h-5 w-5" />
          )}
        </button>

        <Link
          to={`/products/${product.slug}`}
          aria-label={`View ${product.name}`}
          className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-white text-brand-800 opacity-0 shadow-md transition duration-300 hover:bg-brand-800 hover:text-white group-hover:translate-y-0 group-hover:opacity-100"
        >
          <HiArrowUpRight className="h-5 w-5" />
        </Link>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-earth-600">
              HimaCraft Collection
            </p>

            <h2 className="mt-2 font-display text-2xl leading-tight text-ink">
              <Link
                to={`/products/${product.slug}`}
                className="transition hover:text-brand-700"
              >
                {product.name}
              </Link>
            </h2>

            <p className="mt-2 text-sm text-muted">
              {variant.name}
            </p>

            {(variant.size || variant.color) && (
              <p className="mt-1 text-xs text-muted">
                {[variant.size, variant.color]
                  .filter(Boolean)
                  .join(' / ')}
              </p>
            )}

            {variant.sku && (
              <p className="mt-1 text-[11px] text-stone-400">
                SKU: {variant.sku}
              </p>
            )}
          </div>

          <div className="shrink-0 text-right">
            <p className="text-sm font-semibold text-brand-900">
              {formatPrice(variant.price, variant.currency)}
            </p>

            {variant.compareAtPrice !== null &&
              variant.compareAtPrice > variant.price && (
                <p className="mt-1 text-xs text-stone-400 line-through">
                  {formatPrice(
                    variant.compareAtPrice,
                    variant.currency,
                  )}
                </p>
              )}
          </div>
        </div>

        <div className="mt-5 border-t border-stone-100 pt-4">
          {canAddToCart ? (
            <p className="flex items-center gap-2 text-xs font-medium text-brand-700">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
              {item.availableStock} available
            </p>
          ) : (
            <p className="flex items-center gap-2 text-xs font-medium text-earth-700">
              <span className="h-1.5 w-1.5 rounded-full bg-earth-500" />
              {!isProductActive
                ? 'This product variant is no longer available.'
                : 'Currently out of stock.'}
            </p>
          )}

          <div className="mt-4 flex items-center gap-3">
            <button
              type="button"
              onClick={onAddToCart}
              disabled={!canAddToCart || isAddingToCart}
              className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-800 px-4 py-3 text-xs font-semibold tracking-wide text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-stone-200 disabled:text-stone-500"
            >
              <HiOutlineShoppingBag className="h-4 w-4" />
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
              aria-label={`Remove ${product.name}`}
              title="Remove item"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
            >
              <HiTrash className="h-4 w-4" />
            </button>
          </div>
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
  const itemCount = wishlist?.itemCount ?? 0

  if (wishlistQuery.isPending) {
    return (
      <main className="min-h-[60vh] bg-ivory px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="h-9 w-52 animate-pulse rounded bg-stone-200" />
          <div className="mt-4 h-4 w-36 animate-pulse rounded bg-stone-200" />

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 3 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl bg-white"
              >
                <div className="aspect-[5/4] animate-pulse bg-stone-200" />
                <div className="space-y-3 p-6">
                  <div className="h-3 w-28 animate-pulse rounded bg-stone-200" />
                  <div className="h-6 w-3/4 animate-pulse rounded bg-stone-200" />
                  <div className="h-10 animate-pulse rounded bg-stone-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    )
  }

  if (wishlistQuery.isError) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-ivory px-5 py-16">
        <div className="max-w-md text-center">
          <HiHeart className="mx-auto h-10 w-10 text-earth-500" />

          <h1 className="mt-5 font-display text-3xl text-ink">
            Your wishlist is waiting
          </h1>

          <p className="mt-3 text-sm text-red-700">
            {getErrorMessage(wishlistQuery.error)}
          </p>

          <button
            type="button"
            onClick={() => void wishlistQuery.refetch()}
            className="mt-6 rounded-lg bg-brand-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Try again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-ivory px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-earth-700 transition hover:text-brand-800"
        >
          <HiArrowLeft className="h-4 w-4" />
          Continue shopping
        </Link>

        <section className="mt-8 flex flex-col justify-between gap-5 border-b border-stone-200 pb-8 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-earth-600">
              Your personal collection
            </p>

            <h1 className="mt-2 font-display text-4xl leading-tight text-ink sm:text-5xl">
              Things you love.
            </h1>

            <p className="mt-3 max-w-lg text-sm leading-6 text-muted">
              Keep the pieces that caught your eye close. Your
              favourite Himalayan crafts, all in one place.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start rounded-xl border border-stone-200 bg-white px-5 py-3 sm:self-auto">
            <HiHeart className="h-5 w-5 text-earth-600" />

            <div>
              <p className="text-xl font-semibold leading-none text-brand-900">
                {itemCount}
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
                Saved {itemCount === 1 ? 'item' : 'items'}
              </p>
            </div>
          </div>
        </section>

        {items.length === 0 ? (
          <section className="mx-auto flex max-w-xl flex-col items-center py-20 text-center sm:py-28">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream">
              <HiHeart className="h-9 w-9 text-earth-600" />
            </div>

            <p className="mt-7 text-[10px] font-semibold uppercase tracking-[0.2em] text-earth-600">
              Nothing saved just yet
            </p>

            <h2 className="mt-2 font-display text-3xl text-ink sm:text-4xl">
              Your wishlist is empty.
            </h2>

            <p className="mt-3 max-w-sm text-sm leading-6 text-muted">
              Discover thoughtfully crafted pieces and save the
              ones you would love to make yours.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-3xl bg-brand-800 px-6 py-3.5 text-sm font-semibold !text-white transition hover:bg-brand-700"
            >
              Explore the collection
              <HiArrowUpRight className="h-4 w-4" />
            </Link>
          </section>
        ) : (
          <>
            <div className="mb-6 mt-8 flex items-center justify-between">
              <p className="text-sm text-muted">
                Showing {items.length} saved{' '}
                {items.length === 1 ? 'piece' : 'pieces'}
              </p>
            </div>

            <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
          </>
        )}

        {removeMutation.isError && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {getErrorMessage(removeMutation.error)}
          </p>
        )}

        {addCartMutation.isError && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {getErrorMessage(addCartMutation.error)}
          </p>
        )}
      </div>
    </main>
  )
}
