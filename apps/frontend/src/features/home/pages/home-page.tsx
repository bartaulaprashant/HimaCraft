
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, RefreshCw } from "lucide-react";

import { useSession, useSessionActions } from "../../auth/hooks/use-session";
import { usePublicCategories } from "../../categories/hooks/use-categories";
import { PublicProductCard } from "../../products/components/public-product-card";
import { usePublicProducts } from "../../products/hook/use-catalog";

export function HomePage() {
  const { status, error } = useSession();
  const { refreshUser } = useSessionActions();

  const {
    data: categories,
    isLoading: isCategoriesLoading,
    isError: isCategoriesError,
    refetch: refetchCategories,
  } = usePublicCategories();

  const {
    data: productData,
    isLoading: isProductsLoading,
    isError: isProductsError,
    refetch: refetchProducts,
  } = usePublicProducts({
    page: 1,
    limit: 8,
    sortBy: "newest",
  });

  const parentCategories =
    categories?.filter((category) => !category.parentId).slice(0, 3) ?? [];

  const featuredProducts =
    productData?.products.filter((product) => product.isFeatured) ?? [];

  const displayedProducts = (
    featuredProducts.length > 0
      ? featuredProducts
      : productData?.products ?? []
  ).slice(0, 4);

  const heroImage =
    categories?.find((category) => category.imageUrl)?.imageUrl ??
    productData?.products.find((product) => product.images[0])?.images[0]?.url;

  return (
    <div className="overflow-hidden">
      {status === "error" && (
        <div className="border-b border-red-200 bg-red-50 px-5 py-3">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-red-700">
              {error instanceof Error
                ? error.message
                : "Unable to verify your session."}
            </p>
            <button
              type="button"
              onClick={() => void refreshUser()}
              className="inline-flex items-center gap-2 text-sm font-semibold text-red-800 hover:text-red-950"
            >
              <RefreshCw size={14} />
              Try again
            </button>
          </div>
        </div>
      )}

      {/* Hero */}
      <section className="relative bg-ivory">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-16 sm:px-8 sm:py-20 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:py-24">
          <div className="relative z-10">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
              <span className="h-px w-9 bg-earth-600" />
              Made in Nepal, treasured everywhere
            </p>

            <h1 className="mt-7 max-w-2xl font-display text-6xl font-medium leading-[0.98] tracking-tight text-brand-900 sm:text-7xl lg:text-[5.5rem]">
              A little piece of
              <span className="block italic text-earth-600">
                the Himalayas.
              </span>
            </h1>

            <p className="mt-7 max-w-lg text-base leading-8 text-muted sm:text-lg">
              Discover the warmth of authentic Nepali Pashmina and the
              character of handcrafted treasures, thoughtfully brought
              together by HimaCraft.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link
                to="/products"
               className="group inline-flex items-center gap-3 rounded-full bg-brand-900 px-7 py-4 text-sm font-semibold !text-white transition hover:bg-brand-700"
              >
                Explore the collection
                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                to="/categories"
                className="inline-flex items-center gap-2 px-3 py-3 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
              >
                Discover categories
                <ArrowUpRight size={16} />
              </Link>
            </div>

            <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-4 border-t border-brand-900/10 pt-7">
              <div>
                <p className="font-display text-2xl text-brand-900">
                  Nepal
                </p>
                <p className="mt-1 text-xs tracking-wide text-muted">
                  Our home and inspiration
                </p>
              </div>
              <div className="h-9 w-px bg-brand-900/15" />
              <div>
                <p className="font-display text-2xl text-brand-900">
                  Handcrafted
                </p>
                <p className="mt-1 text-xs tracking-wide text-muted">
                  Rooted in tradition
                </p>
              </div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
            <div className="absolute -right-5 -top-5 h-32 w-32 rounded-full border border-earth-500/30 sm:-right-8 sm:-top-8 sm:h-44 sm:w-44" />

            <div className="relative aspect-[4/5] overflow-hidden rounded-t-[48%] rounded-b-2xl bg-cream">
              {heroImage ? (
                <img
                  src={heroImage}
                  alt="Discover Nepali craftsmanship at HimaCraft"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center bg-gradient-to-br from-brand-200 via-cream to-earth-200 p-8 text-center">
                  <span className="font-display text-5xl italic text-brand-900">
                    HimaCraft
                  </span>
                  <span className="mt-3 text-xs uppercase tracking-[0.25em] text-brand-800">
                    Inspired by the Himalayas
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/45 via-transparent to-transparent" />

              <div className="absolute bottom-7 left-7 right-7 text-white">
                <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/80">
                  The HimaCraft edit
                </p>
                <p className="mt-2 font-display text-3xl sm:text-4xl">
                  Crafted with heritage.
                </p>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-5 max-w-[190px] rounded-xl border border-stone-200/70 bg-white p-4 shadow-card sm:-left-10 sm:max-w-[220px] sm:p-5">
              <p className="font-display text-xl italic text-brand-900">
                From the heart of Nepal
              </p>
              <p className="mt-2 text-xs leading-5 text-muted">
                Explore traditional materials, thoughtful details and
                distinctive craftsmanship.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Collections */}
      <section className="bg-white py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
                Find something special
              </p>
              <h2 className="mt-3 font-display text-4xl text-brand-900 sm:text-5xl">
                Explore our collections
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
                Browse the different categories that bring together
                Nepali craft, materials and traditions.
              </p>
            </div>

            <Link
              to="/categories"
              className="group inline-flex items-center gap-2 pb-1 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
            >
              View all collections
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {isCategoriesLoading && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((item) => (
                <div
                  key={item}
                  className="aspect-[4/5] animate-pulse rounded-2xl bg-cream"
                />
              ))}
            </div>
          )}

          {isCategoriesError && (
            <div className="mt-10 rounded-xl border border-red-100 bg-red-50 p-6">
              <p className="text-sm text-red-700">
                Unable to load collections.
              </p>
              <button
                type="button"
                onClick={() => void refetchCategories()}
                className="mt-3 text-sm font-semibold text-brand-800 underline"
              >
                Try again
              </button>
            </div>
          )}

          {!isCategoriesLoading &&
            !isCategoriesError &&
            parentCategories.length === 0 && (
              <p className="mt-10 rounded-xl bg-ivory p-8 text-center text-sm text-muted">
                Collections will be available soon.
              </p>
            )}

          {!isCategoriesLoading &&
            !isCategoriesError &&
            parentCategories.length > 0 && (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {parentCategories.map((category, index) => (
                  <Link
                    key={category.id}
                    to={`/categories/${category.slug}`}
                    className="group relative block overflow-hidden rounded-2xl bg-cream"
                  >
                    <div className="aspect-[4/5] overflow-hidden">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-100 to-earth-100">
                          <span className="font-display text-3xl text-brand-800">
                            {category.name}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-brand-950/5 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-6 sm:p-7">
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-white/75">
                        Collection {String(index + 1).padStart(2, "0")}
                      </p>
                      <div className="mt-2 flex items-end justify-between gap-3">
                        <div>
                          <h3 className="font-display text-3xl text-white sm:text-4xl">
                            {category.name}
                          </h3>
                          {category._count?.products !== undefined && (
                            <p className="mt-2 text-xs text-white/75">
                              {category._count.products} products
                            </p>
                          )}
                        </div>
                        <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 text-white transition group-hover:bg-white group-hover:text-brand-900">
                          <ArrowUpRight size={19} />
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
        </div>
      </section>

      {/* Featured products */}
      <section className="bg-ivory py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-6 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
                Worth discovering
              </p>
              <h2 className="mt-3 font-display text-4xl text-brand-900 sm:text-5xl">
                Pieces to treasure
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-7 text-muted">
                A selection from the HimaCraft catalogue, chosen to help
                you discover something meaningful.
              </p>
            </div>

            <Link
              to="/products"
              className="group inline-flex items-center gap-2 pb-1 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
            >
              Shop all products
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>

          {isProductsLoading && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-2xl bg-white"
                >
                  <div className="aspect-[4/3] bg-cream" />
                  <div className="space-y-3 p-4">
                    <div className="h-3 w-1/3 rounded bg-cream" />
                    <div className="h-4 w-3/4 rounded bg-cream" />
                    <div className="h-3 w-1/2 rounded bg-cream" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isProductsError && (
            <div className="mt-10 rounded-xl border border-red-100 bg-red-50 p-6">
              <p className="text-sm text-red-700">
                Unable to load products.
              </p>
              <button
                type="button"
                onClick={() => void refetchProducts()}
                className="mt-3 text-sm font-semibold text-brand-800 underline"
              >
                Try again
              </button>
            </div>
          )}

          {!isProductsLoading &&
            !isProductsError &&
            displayedProducts.length === 0 && (
              <p className="mt-10 rounded-xl border border-brand-900/10 bg-white p-8 text-center text-sm text-muted">
                New products are on their way. Please check back soon.
              </p>
            )}

          {!isProductsLoading &&
            !isProductsError &&
            displayedProducts.length > 0 && (
              <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                {displayedProducts.map((product) => (
                  <PublicProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
        </div>
      </section>

      {/* Craftsmanship story */}
      <section className="relative overflow-hidden bg-brand-900 py-20 text-white sm:py-28">
        <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10" />
        <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-white/10" />

        <div className="relative mx-auto grid max-w-7xl gap-10 px-6 sm:px-8 lg:grid-cols-[1fr_0.8fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-earth-300">
              More than a product
            </p>
            <h2 className="mt-5 max-w-2xl font-display text-5xl leading-[1.05] sm:text-6xl">
              Every piece carries a story.
            </h2>
          </div>

          <div>
            <p className="text-base leading-8 text-stone-300">
              Nepal's craft traditions are shaped by generations of
              knowledge, distinctive materials and careful workmanship.
              HimaCraft brings Pashmina and handicraft discoveries
              together in one place.
            </p>
            <Link
              to="/products"
              className="group mt-8 inline-flex items-center gap-3 border-b border-earth-400 pb-2 text-sm font-semibold text-white transition hover:text-earth-200"
            >
              Discover HimaCraft
              <ArrowUpRight
                size={17}
                className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Closing CTA */}
      <section className="bg-cream px-6 py-16 sm:px-8 sm:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
            Your next discovery awaits
          </p>
          <h2 className="mt-4 max-w-2xl font-display text-4xl text-brand-900 sm:text-5xl">
            Find something that feels like yours.
          </h2>
          <p className="mt-4 max-w-lg text-sm leading-7 text-muted">
            Explore the HimaCraft collection and discover pieces inspired
            by Nepal's rich craft heritage.
          </p>
          <Link
            to="/products"
           className="mt-8 inline-flex items-center gap-3 rounded-full bg-brand-900 px-7 py-4 text-sm font-semibold !text-white transition hover:bg-brand-700"
          >
            Start exploring
            <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
