import { useState } from "react";
import { Link, useParams } from "react-router-dom";

import { useSession } from "../../auth/hooks/use-session";
import { useAddCartItem } from "../../cart/hooks/use-cart";
import { usePublicProduct } from "../hook/use-catalog";
import { WishlistButton } from '../../wishlist/components/wishlist-button'
import type { PublicProductDetail } from "../types/catalog.types";

function formatPrice(amount: number, currency: string) {
  return new Intl.NumberFormat("en-NP", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function ProductDetailPage() {
  const { slug = "" } = useParams();
  const {
    data: product,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicProduct(slug);

  if (isLoading) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center text-stone-500">
        Loading product...
      </main>
    );
  }

  if (isError || !product) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">
          Unable to load product
        </h1>
        <p className="mt-3 text-sm text-red-700">
          {error instanceof Error
            ? error.message
            : "This product may not exist or is unavailable."}
        </p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>
        <div className="mt-5">
          <Link to="/products" className="text-sm font-medium text-amber-800">
            Browse products
          </Link>
        </div>
      </main>
    );
  }

  return <ProductDetailContent key={product.id} product={product} />;
}

function ProductDetailContent({ product }: { product: PublicProductDetail }) {
  const [selectedVariantId, setSelectedVariantId] = useState("");
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const { user, status } = useSession();
  const addToCart = useAddCartItem();

  const selectedVariant =
    product.variants.find((variant) => variant.id === selectedVariantId) ??
    product.variants[0];

  const availableStock = selectedVariant?.inventory
    ? Math.max(
        0,
        selectedVariant.inventory.quantity - selectedVariant.inventory.reserved,
      )
    : 0;

  const isInStock = availableStock > 0;
  const primaryImage = product.images[selectedImageIndex];

  const canAddToCart =
    user?.role === "CUSTOMER" &&
    selectedVariant !== undefined &&
    isInStock &&
    quantity >= 1 &&
    quantity <= availableStock &&
    !addToCart.isPending;

  function handleAddToCart() {
    if (!selectedVariant || !canAddToCart) return;

    addToCart.mutate({
      variantId: selectedVariant.id,
      quantity,
    });
  }

  return (
    <main className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <Link to="/" className="text-sm font-semibold text-amber-800">
            HimaCraft
          </Link>
          <span className="mx-3 text-stone-300">/</span>
          <Link
            to="/products"
            className="text-sm text-stone-600 hover:text-amber-800"
          >
            Products
          </Link>
          <span className="mx-3 text-stone-300">/</span>
          <span className="text-sm font-medium text-stone-900">
            {product.name}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Product images */}
          <div>
            <div className="aspect-square overflow-hidden rounded-2xl bg-stone-100">
              {primaryImage ? (
                <img
                  src={primaryImage.url}
                  alt={primaryImage.altText || product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full items-center justify-center text-sm text-stone-400">
                  Image coming soon
                </div>
              )}
            </div>

            {product.images.length > 1 && (
              <div className="mt-4 grid grid-cols-5 gap-3">
                {product.images.map((image, index) => (
                  <button
                    key={image.id}
                    type="button"
                    onClick={() => setSelectedImageIndex(index)}
                    aria-label={`View product image ${index + 1}`}
                    aria-pressed={selectedImageIndex === index}
                    className={`aspect-square overflow-hidden rounded-lg border-2 ${
                      selectedImageIndex === index
                        ? "border-amber-800"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image.url}
                      alt={image.altText || `${product.name} ${index + 1}`}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product information */}
          <div>
            <Link
              to={`/categories/${product.category.slug}`}
              className="text-sm font-semibold uppercase tracking-wider text-amber-800 hover:text-amber-900"
            >
              {product.category.name}
            </Link>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              {product.name}
            </h1>

            {product.material && (
              <p className="mt-3 text-sm text-stone-500">
                Material: {product.material}
              </p>
            )}

            <p className="mt-2 text-sm text-stone-500">
              Origin: {product.origin}
            </p>

            <div className="mt-6">
              {selectedVariant ? (
                <>
                  <p className="text-2xl font-semibold text-stone-900">
                    {formatPrice(
                      selectedVariant.price,
                      selectedVariant.currency,
                    )}
                  </p>

                  {selectedVariant.compareAtPrice !== null &&
                    selectedVariant.compareAtPrice > selectedVariant.price && (
                      <p className="mt-1 text-sm text-stone-400 line-through">
                        {formatPrice(
                          selectedVariant.compareAtPrice,
                          selectedVariant.currency,
                        )}
                      </p>
                    )}
                </>
              ) : (
                <p className="text-sm text-stone-500">Price unavailable</p>
              )}
            </div>

            <div className="mt-8">
              <h2 className="text-sm font-semibold text-stone-900">
                Select variant
              </h2>

              {product.variants.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-3">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;

                    const stock = variant.inventory
                      ? Math.max(
                          0,
                          variant.inventory.quantity -
                            variant.inventory.reserved,
                        )
                      : 0;

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => {
                          setSelectedVariantId(variant.id);
                          setQuantity(1);
                          addToCart.reset();
                        }}
                        aria-pressed={isSelected}
                        className={`rounded-lg border px-4 py-3 text-left transition ${
                          isSelected
                            ? "border-amber-800 bg-amber-50 text-amber-900"
                            : "border-stone-300 bg-white text-stone-700 hover:border-stone-500"
                        }`}
                      >
                        <span className="block text-sm font-medium">
                          {variant.name}
                        </span>
                        {(variant.size || variant.color) && (
                          <span className="mt-1 block text-xs text-stone-500">
                            {[variant.size, variant.color]
                              .filter(Boolean)
                              .join(" / ")}
                          </span>
                        )}
                        <span className="mt-1 block text-xs text-stone-500">
                          {stock > 0 ? `${stock} available` : "Out of stock"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-3 text-sm text-stone-500">
                  No active variants are available for this product.
                </p>
              )}
            </div>

            {selectedVariant && (
              <div className="mt-6">
                <p className="text-sm font-medium text-stone-700">
                  Availability:{" "}
                  <span
                    className={isInStock ? "text-green-700" : "text-red-700"}
                  >
                    {isInStock ? `${availableStock} in stock` : "Out of stock"}
                  </span>
                </p>
              </div>
            )}

            {selectedVariant && (
              <div className="mt-4">
                <WishlistButton
                  variantId={selectedVariant.id}
                  productName={product.name}
                />
              </div>
            )}

            {user?.role === "CUSTOMER" && selectedVariant && isInStock && (
              <div className="mt-6 flex flex-wrap items-end gap-4">
                <div>
                  <label
                    htmlFor="product-quantity"
                    className="mb-2 block text-sm font-medium text-stone-700"
                  >
                    Quantity
                  </label>
                  <input
                    id="product-quantity"
                    type="number"
                    min={1}
                    max={Math.min(99, availableStock)}
                    value={quantity}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      setQuantity(
                        Number.isInteger(value) && value >= 1
                          ? Math.min(value, 99, availableStock)
                          : 1,
                      );
                    }}
                    className="w-24 rounded-lg border border-stone-300 bg-white px-3 py-3 text-sm outline-none focus:border-amber-800"
                  />
                </div>

                <button
                  type="button"
                  disabled={!canAddToCart}
                  onClick={handleAddToCart}
                  className="rounded-lg bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {addToCart.isPending ? "Adding..." : "Add to cart"}
                </button>
              </div>
            )}

            {status === "checking" && (
              <p className="mt-6 text-sm text-stone-500">
                Checking your account...
              </p>
            )}

            {status === "unauthenticated" && (
              <p className="mt-6 text-sm text-stone-600">
                <Link
                  to="/login"
                  className="font-semibold text-amber-800 hover:text-amber-900"
                >
                  Sign in
                </Link>{" "}
                as a customer to add this product to your cart.
              </p>
            )}

            {user && user.role !== "CUSTOMER" && (
              <p className="mt-6 text-sm text-stone-500">
                Cart purchases are available to customer accounts.
              </p>
            )}

            {addToCart.isSuccess && (
              <p className="mt-4 text-sm font-medium text-green-700">
                Added to cart successfully.
              </p>
            )}

            {addToCart.isError && (
              <p className="mt-4 text-sm text-red-700">
                {addToCart.error instanceof Error
                  ? addToCart.error.message
                  : "Unable to add this item to your cart."}
              </p>
            )}

            <div className="mt-10 border-t border-stone-200 pt-8">
              <h2 className="text-lg font-semibold text-stone-900">
                Product description
              </h2>
              <p className="mt-3 whitespace-pre-line leading-7 text-stone-600">
                {product.description}
              </p>
            </div>

            {product.artisan && (
              <div className="mt-8 border-t border-stone-200 pt-8">
                <h2 className="text-lg font-semibold text-stone-900">
                  Made by {product.artisan.name}
                  {product.artisan.isVerified && (
                    <span className="ml-2 text-xs font-medium text-green-700">
                      Verified artisan
                    </span>
                  )}
                </h2>

                {product.artisan.location && (
                  <p className="mt-2 text-sm text-stone-500">
                    {product.artisan.location}
                  </p>
                )}

                {product.artisan.bio && (
                  <p className="mt-3 whitespace-pre-line leading-7 text-stone-600">
                    {product.artisan.bio}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
