
import { Link } from "react-router-dom";
import { HiArrowUpRight } from "react-icons/hi2";

import { WishlistButton } from "../../wishlist/components/wishlist-button";
import type { PublicProduct } from "../types/catalog.types";

interface PublicProductCardProps {
  product: PublicProduct;
}

export function PublicProductCard({ product }: PublicProductCardProps) {
  const lowestPriceVariant = [...product.variants].sort(
    (a, b) => a.price - b.price,
  )[0];

  const primaryImage = product.images[0];
  const productUrl = `/products/${product.slug}`;

  const formattedPrice = lowestPriceVariant
    ? new Intl.NumberFormat("en-NP", {
        style: "currency",
        currency: lowestPriceVariant.currency,
        maximumFractionDigits: 0,
      }).format(lowestPriceVariant.price)
    : null;

  return (
    <article className="group min-w-0 rounded-3xl border border-stone-200/80 bg-white p-3 shadow-[0_3px_16px_rgba(41,40,32,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-[0_14px_32px_rgba(41,40,32,0.09)]">
      <div className="relative overflow-hidden rounded-2xl bg-cream">
        <Link
          to={productUrl}
          aria-label={`View ${product.name}`}
          className="relative block aspect-[5/6] overflow-hidden"
        >
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.altText || product.name}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 bg-[#eee9df] text-earth-600">
              <span className="font-display text-3xl italic">
                HimaCraft
              </span>
              <span className="text-[10px] tracking-[0.18em]">
                IMAGE COMING SOON
              </span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent" />

          <span className="absolute bottom-4 right-4 flex h-10 w-10 translate-y-2 items-center justify-center rounded-full bg-ivory text-brand-800 opacity-0 shadow-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <HiArrowUpRight size={19} aria-hidden="true" />
          </span>
        </Link>
      </div>

      <div className="px-1.5 pb-1.5 pt-4">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.17em] text-earth-600">
            {product.category.name}
          </p>

          {product.material && (
            <p className="shrink-0 truncate text-xs text-muted">
              {product.material}
            </p>
          )}
        </div>

        <h3 className="mt-2 line-clamp-2 min-h-[3.2rem] font-display text-[22px] leading-[1.12] text-ink transition-colors duration-200 group-hover:text-brand-700">
          <Link to={productUrl}>{product.name}</Link>
        </h3>

        <div className="mt-3 flex min-h-[3.25rem] items-center justify-between gap-2 border-t border-stone-100 pt-3">
          <div className="min-w-0">
            {formattedPrice ? (
              <>
                <p className="text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
                  Starting from
                </p>
                <p className="mt-1 text-sm font-semibold tabular-nums text-brand-800">
                  {formattedPrice}
                </p>
              </>
            ) : (
              <p className="text-xs text-muted">Price unavailable</p>
            )}
          </div>

          {lowestPriceVariant && (
            <div className="shrink-0">
              <WishlistButton
                variantId={lowestPriceVariant.id}
                productName={product.name}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
