import type { PublicProduct } from '../types/catalog.types'

interface PublicProductCardProps {
  product: PublicProduct
}

// function formatPrice(amount: number, currency: string) {
//   return new Intl.NumberFormat('en-NP', {
//     style: 'currency',
//     currency,
//     maximumFractionDigits: 0,
//   }).format(amount)
// }

export function PublicProductCard({
  product,
}: PublicProductCardProps) {
  const lowestPriceVariant = [...product.variants].sort(
    (a, b) => a.price - b.price,
  )[0]

  const primaryImage = product.images[0]

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-1 hover:shadow-lg">
      <div className="aspect-[4/3] overflow-hidden bg-stone-100">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.altText || product.name}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            Image coming soon
          </div>
        )}
      </div>

      <div className="p-4">
        <p className="text-xs font-medium uppercase tracking-wider text-amber-800">
          {product.category.name}
        </p>

        <h3 className="mt-2 line-clamp-2 font-semibold text-stone-900">
          {product.name}
        </h3>

        {product.material && (
          <p className="mt-1 text-sm text-stone-500">
            {product.material}
          </p>
        )}

        <div className="mt-4">
          {lowestPriceVariant ? (
            <p className="font-semibold text-stone-900">
              From{' '}
              {new Intl.NumberFormat('en-NP', {
                style: 'currency',
                currency: lowestPriceVariant.currency,
                maximumFractionDigits: 0,
              }).format(lowestPriceVariant.price)}
            </p>
          ) : (
            <p className="text-sm text-stone-500">
              Price unavailable
            </p>
          )}
        </div>
      </div>
    </article>
  )
}