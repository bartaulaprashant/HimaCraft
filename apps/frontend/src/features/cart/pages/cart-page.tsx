import { Link } from "react-router-dom";
import {
  HiArrowLeft,
  HiMinus,
  HiPlus,
  HiOutlineShoppingBag,
  HiTrash,
} from "react-icons/hi2";

import {
  useCart,
  useClearCart,
  useRemoveCartItem,
  useUpdateCartItem,
} from "../hooks/use-cart";
import type { CartItem } from "../types/cart.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

function CartItemCard({
  item,
  onUpdate,
  onRemove,
  isUpdating,
  isRemoving,
}: {
  item: CartItem;
  onUpdate: (quantity: number) => void;
  onRemove: () => void;
  isUpdating: boolean;
  isRemoving: boolean;
}) {
  const { variant } = item;
  const { product } = variant;

  const image = product.images[0];
  const canAdjustQuantity =
    variant.isActive && product.status === "ACTIVE" && item.availableStock > 0;

  const canIncrease =
    canAdjustQuantity && item.quantity < Math.min(99, item.availableStock);

  const needsStockAdjustment =
    canAdjustQuantity && item.quantity > item.availableStock;

  return (
    <article className="flex flex-col gap-4 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-[0_2px_12px_rgba(41,40,32,0.035)] transition-shadow duration-300 hover:shadow-[0_8px_24px_rgba(41,40,32,0.06)] sm:flex-row sm:gap-5 sm:p-5">
      <Link
        to={`/products/${product.slug}`}
        aria-label={`View ${product.name}`}
        className="h-36 w-full shrink-0 overflow-hidden rounded-xl bg-cream sm:h-36 sm:w-32"
      >
        {image ? (
          <img
            src={image.url}
            alt={image.altText || product.name}
            className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-muted">
            No image
          </div>
        )}
      </Link>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-earth-600">
              HimaCraft Collection
            </p>

            <Link
              to={`/products/${product.slug}`}
              className="mt-1 block font-display text-xl leading-tight text-ink transition-colors hover:text-brand-700"
            >
              {product.name}
            </Link>

            <p className="mt-1 text-sm text-muted">
              {variant.name}
              {variant.sku && ` · ${variant.sku}`}
            </p>

            {(variant.size || variant.color) && (
              <p className="mt-1 text-xs text-muted">
                {[variant.size, variant.color].filter(Boolean).join(" / ")}
              </p>
            )}
          </div>

          <p className="text-sm font-semibold tabular-nums text-brand-800">
            {formatPrice(item.lineTotal, variant.currency)}
          </p>
        </div>

        <p className="mt-3 text-xs text-muted">
          {formatPrice(variant.price, variant.currency)} each
        </p>

        {!item.isAvailable && (
          <div className="mt-3 rounded-xl border border-earth-200 bg-earth-50 px-3 py-2.5 text-sm text-earth-700">
            {!variant.isActive || product.status !== "ACTIVE" ? (
              <p>This product variant is no longer available.</p>
            ) : item.availableStock === 0 ? (
              <p>This item is currently out of stock.</p>
            ) : (
              <p>
                Only {item.availableStock} available. Your cart quantity needs
                to be adjusted.
              </p>
            )}
          </div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
          <div className="flex flex-wrap items-center gap-3">
            {canAdjustQuantity && !needsStockAdjustment ? (
              <div className="inline-flex items-center rounded-full border border-stone-200 bg-ivory">
                <button
                  type="button"
                  aria-label={`Decrease quantity of ${product.name}`}
                  disabled={isUpdating || item.quantity <= 1}
                  onClick={() => onUpdate(item.quantity - 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-brand-800 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <HiMinus size={14} aria-hidden="true" />
                </button>

                <span className="min-w-8 text-center text-sm font-semibold tabular-nums text-ink">
                  {item.quantity}
                </span>

                <button
                  type="button"
                  aria-label={`Increase quantity of ${product.name}`}
                  disabled={isUpdating || !canIncrease}
                  onClick={() => onUpdate(item.quantity + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-brand-800 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <HiPlus size={14} aria-hidden="true" />
                </button>
              </div>
            ) : needsStockAdjustment ? (
              <button
                type="button"
                disabled={isUpdating}
                onClick={() => onUpdate(item.availableStock)}
                className="rounded-full border border-earth-300 px-4 py-2 text-xs font-semibold text-earth-700 transition hover:bg-earth-50 disabled:opacity-50"
              >
                {isUpdating
                  ? "Updating..."
                  : `Reduce to ${item.availableStock} available`}
              </button>
            ) : (
              <span className="text-xs text-muted">
                Quantity: {item.quantity}
              </span>
            )}

            {isUpdating && (
              <span className="text-xs text-muted">Updating...</span>
            )}
          </div>

          <button
            type="button"
            onClick={onRemove}
            disabled={isRemoving}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-earth-700 transition hover:text-red-700 disabled:opacity-50"
          >
            <HiTrash size={15} aria-hidden="true" />
            {isRemoving ? "Removing..." : "Remove"}
          </button>
        </div>
      </div>
    </article>
  );
}

export function CartPage() {
  const cartQuery = useCart();
  const updateMutation = useUpdateCartItem();
  const removeMutation = useRemoveCartItem();
  const clearMutation = useClearCart();

  const cart = cartQuery.data;
  const items = cart?.items ?? [];

  function handleClearCart() {
    if (items.length === 0) return;

    const confirmed = window.confirm(
      "Are you sure you want to remove all items from your cart?",
    );

    if (confirmed) {
      clearMutation.mutate();
    }
  }

  if (cartQuery.isPending) {
    return (
      <main className="mx-auto min-h-[60vh] max-w-6xl px-5 py-24">
        <div className="animate-pulse space-y-5">
          <div className="h-8 w-48 rounded bg-cream" />
          <div className="h-36 rounded-2xl bg-cream" />
          <div className="h-36 rounded-2xl bg-cream" />
        </div>
      </main>
    );
  }

  if (cartQuery.isError) {
    return (
      <main className="mx-auto flex min-h-[60vh] max-w-6xl flex-col items-center justify-center px-5 py-20 text-center">
        <h1 className="font-display text-3xl text-ink">
          Unable to load your cart
        </h1>

        <p className="mt-3 text-sm text-red-700">
          {getErrorMessage(cartQuery.error)}
        </p>

        <button
          type="button"
          onClick={() => void cartQuery.refetch()}
          className="mt-6 rounded-full bg-brand-800 px-6 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
        >
          Try again
        </button>
      </main>
    );
  }

  return (
    <main className="min-h-[70vh] bg-ivory px-5 py-10 sm:px-8 sm:py-14">
      <div className="mx-auto max-w-6xl">
        <Link
          to="/products"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-brand-700 transition hover:text-earth-600"
        >
          <HiArrowLeft size={15} aria-hidden="true" />
          Continue shopping
        </Link>

        <div className="mt-7 flex flex-wrap items-end justify-between gap-4 border-b border-stone-200 pb-6">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-earth-600">
              Your selection
            </p>

            <h1 className="mt-1 font-display text-4xl leading-tight text-ink sm:text-5xl">
              Shopping cart
            </h1>

            <p className="mt-2 text-sm text-muted">
              {cart?.itemCount ?? 0}{" "}
              {(cart?.itemCount ?? 0) === 1 ? "item" : "items"} in your cart
            </p>
          </div>

          {items.length > 0 && (
            <button
              type="button"
              onClick={handleClearCart}
              disabled={clearMutation.isPending}
              className="text-xs font-semibold text-earth-700 transition hover:text-red-700 disabled:opacity-50"
            >
              {clearMutation.isPending ? "Clearing..." : "Clear cart"}
            </button>
          )}
        </div>

        {cartQuery.isSuccess && items.length === 0 && (
          <div className="mx-auto flex max-w-xl flex-col items-center px-6 py-20 text-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-cream text-brand-700">
              <HiOutlineShoppingBag size={36} aria-hidden="true" />
            </div>

            <h2 className="mt-6 font-display text-3xl text-ink">
              Your cart is waiting
            </h2>

            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
              Discover handcrafted pieces and find something special to bring a
              little piece of the Himalayas home.
            </p>

            <Link
              to="/products"
              className="mt-7 inline-flex items-center gap-2 rounded-full bg-brand-800 px-7 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
            >
              Explore the collection
              <HiArrowLeft
                size={15}
                className="rotate-180"
                aria-hidden="true"
              />
            </Link>
          </div>
        )}

        {items.length > 0 && (
          <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <section className="min-w-0 space-y-4">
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

            <aside className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-[0_3px_18px_rgba(41,40,32,0.045)] lg:sticky lg:top-28">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-earth-600">
                Your order
              </p>

              <h2 className="mt-1 font-display text-2xl text-ink">
                Order summary
              </h2>

              <div className="mt-6 flex justify-between border-b border-stone-100 pb-4 text-sm text-muted">
                <span>Items</span>
                <span className="font-medium text-ink">
                  {cart?.itemCount ?? 0}
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3">
                <span className="text-sm font-medium text-ink">Subtotal</span>

                <span className="text-lg font-semibold tabular-nums text-brand-800">
                  {formatPrice(cart?.subtotal ?? 0, items[0].variant.currency)}
                </span>
              </div>

              <p className="mt-3 text-xs leading-5 text-muted">
                Shipping and any applicable charges will be calculated during
                checkout.
              </p>

              {items.some((item) => !item.isAvailable) && (
                <p className="mt-5 rounded-xl border border-earth-200 bg-earth-50 p-3 text-xs leading-5 text-earth-700">
                  Some items are unavailable or have limited stock. Update or
                  remove them before proceeding.
                </p>
              )}

              <button
                type="button"
                disabled
                className="mt-7 w-full cursor-not-allowed rounded-full bg-stone-200 px-5 py-3.5 text-sm font-semibold text-stone-500"
              >
                Checkout coming later
              </button>

              <p className="mt-4 text-center text-[10px] leading-5 text-muted">
                Your selected items are waiting for you.
              </p>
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
  );
}
