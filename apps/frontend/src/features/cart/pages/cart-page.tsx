import { Link } from 'react-router-dom'

import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from '../hooks/use-cart'
import type { CartItem } from '../types/cart.types'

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

function CartItemCard({
  item,
  onUpdate,
  onRemove,
  isUpdating,
  isRemoving,
}: {
  item: CartItem
  onUpdate: (quantity: number) => void
  onRemove: () => void
  isUpdating: boolean
  isRemoving: boolean
}) {
  const { variant } = item
  const { product } = variant

  const image = product.images[0]
  const canAdjustQuantity =
    variant.isActive &&
    product.status === 'ACTIVE' &&
    item.availableStock > 0

  const canIncrease =
    canAdjustQuantity &&
    item.quantity < Math.min(99, item.availableStock)

  const needsStockAdjustment =
    canAdjustQuantity &&
    item.quantity > item.availableStock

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
                {[variant.size, variant.color].filter(Boolean).join(' / ')}
              </p>
            )}
          </div>

          <p className="font-semibold text-stone-900">
            {formatPrice(item.lineTotal, variant.currency)}
          </p>
        </div>

        <p className="mt-3 text-sm text-stone-600">
          {formatPrice(variant.price, variant.currency)} each
        </p>

        {!item.isAvailable && (
          <div className="mt-3 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">
            {!variant.isActive || product.status !== 'ACTIVE' ? (
              <p>This product variant is no longer available.</p>
            ) : item.availableStock === 0 ? (
              <p>This item is currently out of stock.</p>
            ) : (
              <p>
                Only {item.availableStock} available. Your cart quantity
                needs to be adjusted.
              </p>
            )}
          </div>
        )}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {canAdjustQuantity && !needsStockAdjustment ? (
              <div className="flex items-center rounded-lg border border-stone-300">
                <button
                  type="button"
                  aria-label={`Decrease quantity of ${product.name}`}
                  disabled={isUpdating || item.quantity <= 1}
                  onClick={() => onUpdate(item.quantity - 1)}
                  className="px-3 py-2 text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  −
                </button>

                <span className="min-w-9 text-center text-sm font-medium text-stone-900">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  aria-label={`Increase quantity of ${product.name}`}
                  disabled={isUpdating || !canIncrease}
                  onClick={() => onUpdate(item.quantity + 1)}
                  className="px-3 py-2 text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  +
                </button>
              </div>
            ) : needsStockAdjustment ? (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(item.availableStock)}
                className="rounded-lg border border-amber-800 px-3 py-2 text-sm font-semibold text-amber-900 hover:bg-amber-50 disabled:opacity-50"
              >
                {isUpdating
                  ? 'Updating...'
                  : `Reduce to ${item.availableStock} available`}
              </button>
            ) : (
              <span className="text-sm text-stone-500">
                Quantity: {item.quantity}
              </span>
            )}

            {isUpdating && (
              <span className="text-xs text-stone-500">Updating...</span>
            )}
          </div>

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

export function CartPage() {
  const cartQuery = useCart()
  const updateMutation = useUpdateCartItem()
  const removeMutation = useRemoveCartItem()
  const clearMutation = useClearCart()

  const cart = cartQuery.data
  const items = cart?.items ?? []

  function handleClearCart() {
    if (items.length === 0) return

    const confirmed = window.confirm(
      'Are you sure you want to remove all items from your cart?',
    )

    if (confirmed) {
      clearMutation.mutate()
    }
  }

  if (cartQuery.isPending) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center text-stone-500">
        Loading your cart...
      </main>
    )
  }

  if (cartQuery.isError) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">
          Unable to load your cart
        </h1>

        <p className="mt-3 text-sm text-red-700">
          {getErrorMessage(cartQuery.error)}
        </p>

        <button
          type="button"
          onClick={() => void cartQuery.refetch()}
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

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
                Shopping cart
              </h1>

              <p className="mt-2 text-sm text-stone-600">
                {cart?.itemCount ?? 0}{' '}
                {(cart?.itemCount ?? 0) === 1 ? 'item' : 'items'} in your cart
              </p>
            </div>

            {items.length > 0 && (
              <button
                type="button"
                onClick={handleClearCart}
                disabled={clearMutation.isPending}
                className="text-sm font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
              >
                {clearMutation.isPending ? 'Clearing...' : 'Clear cart'}
              </button>
            )}
          </div>
        </div>

        {cartQuery.isSuccess && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <h2 className="text-xl font-semibold text-stone-900">
              Your cart is empty
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Discover handcrafted products and add something you love.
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
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_320px]">
            <section className="space-y-4">
              {items.map((item) => (
                <CartItemCard
                  key={item.id}
                  item={item}
                  onUpdate={(quantity) =>
                    updateMutation.mutate({
                      itemId: item.id,
                      quantity,
                    })
                  }
                  onRemove={() => removeMutation.mutate(item.id)}
                  isUpdating={
                    updateMutation.isPending &&
                    updateMutation.variables?.itemId === item.id
                  }
                  isRemoving={
                    removeMutation.isPending &&
                    removeMutation.variables === item.id
                  }
                />
              ))}
            </section>

            <aside className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm lg:sticky lg:top-6">
              <h2 className="text-lg font-semibold text-stone-900">
                Order summary
              </h2>

              <div className="mt-5 flex justify-between border-b border-stone-100 pb-4 text-sm text-stone-600">
                <span>Items</span>
                <span>{cart?.itemCount ?? 0}</span>
              </div>

              <div className="mt-4 flex items-center justify-between">
                <span className="font-semibold text-stone-900">
                  Subtotal
                </span>

                <span className="text-lg font-semibold text-stone-900">
                  {formatPrice(
                    cart?.subtotal ?? 0,
                    items[0].variant.currency,
                  )}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-stone-500">
                Shipping and any applicable charges will be calculated during
                checkout.
              </p>

              {items.some((item) => !item.isAvailable) && (
                <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                  Some items are unavailable or have limited stock. Update
                  or remove them before proceeding.
                </p>
              )}

              <button
                type="button"
                disabled
                className="mt-6 w-full cursor-not-allowed rounded-lg bg-stone-300 px-5 py-3 text-sm font-semibold text-stone-600"
              >
                Checkout coming later
              </button>
            </aside>
          </div>
        )}

        {updateMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(updateMutation.error)}
          </p>
        )}

        {removeMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(removeMutation.error)}
          </p>
        )}

        {clearMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(clearMutation.error)}
          </p>
        )}
      </div>
    </main>
  )
}