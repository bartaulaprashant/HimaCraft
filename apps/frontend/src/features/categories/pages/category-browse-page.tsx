
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, RefreshCw } from 'lucide-react'

import { usePublicCategories } from '../hooks/use-categories'

export function CategoryBrowsePage() {
  const {
    data: categories,
    isLoading,
    isError,
    error,
    refetch,
  } = usePublicCategories()

  const parentCategories =
    categories?.filter((category) => !category.parentId) ?? []

  return (
    <main className="min-h-screen bg-ivory">
      {/* Introduction */}
      <section className="border-b border-brand-900/10 bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 sm:py-20">
          <div className="max-w-3xl">
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
              <span className="h-px w-8 bg-earth-600" />
              Explore HimaCraft
            </p>

            <h1 className="mt-5 font-display text-5xl font-medium leading-tight text-brand-900 sm:text-6xl lg:text-7xl">
              Discover our
              <span className="block italic text-earth-600">
                collections.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted sm:text-base sm:leading-8">
              From the softness of Nepali Pashmina to the character
              of traditional handicrafts, discover pieces that
              celebrate the creativity and heritage of Nepal.
            </p>

            <Link
              to="/products"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
            >
              Browse all products
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:px-8 sm:py-20">
        <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-700">
              Find your inspiration
            </p>
            <h2 className="mt-2 font-display text-4xl text-brand-900 sm:text-5xl">
              Browse by category
            </h2>
          </div>

          {!isLoading && !isError && parentCategories.length > 0 && (
            <p className="text-sm text-muted">
              {parentCategories.length} collections
            </p>
          )}
        </div>

        {isLoading && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse overflow-hidden rounded-2xl bg-white"
              >
                <div className="aspect-[4/5] bg-cream" />
                <div className="space-y-3 p-6">
                  <div className="h-5 w-2/3 rounded bg-cream" />
                  <div className="h-3 w-full rounded bg-cream" />
                  <div className="h-3 w-1/2 rounded bg-cream" />
                </div>
              </div>
            ))}
          </div>
        )}

        {isError && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h3 className="font-display text-2xl text-brand-900">
              We couldn't load the collections
            </h3>

            <p className="mt-2 text-sm text-red-700">
              {error instanceof Error
                ? error.message
                : 'Unable to load categories.'}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && parentCategories.length === 0 && (
          <div className="rounded-2xl border border-brand-900/10 bg-white px-6 py-16 text-center">
            <h3 className="font-display text-3xl text-brand-900">
              New collections are on their way
            </h3>
            <p className="mt-3 text-sm text-muted">
              Please check back soon to discover our collections.
            </p>
          </div>
        )}

        {!isLoading && !isError && parentCategories.length > 0 && (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {parentCategories.map((category, index) => {
              const children =
                categories?.filter(
                  (item) => item.parentId === category.id,
                ) ?? []

              return (
                <article
                  key={category.id}
                  className="group overflow-hidden rounded-2xl border border-brand-900/10 bg-white transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <Link
                    to={`/categories/${category.slug}`}
                    className="relative block overflow-hidden bg-cream"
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
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-brand-100 via-cream to-earth-100 p-6 text-center">
                          <span className="font-display text-3xl text-brand-800">
                            {category.name}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="absolute inset-0 bg-gradient-to-t from-brand-900/75 via-brand-900/5 to-transparent" />

                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/75">
                        Collection {String(index + 1).padStart(2, '0')}
                      </p>

                      <div className="mt-2 flex items-end justify-between gap-3">
                        <h3 className="font-display text-3xl text-white sm:text-4xl">
                          {category.name}
                        </h3>

                        <span className="mb-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/60 text-white transition group-hover:bg-white group-hover:text-brand-900">
                          <ArrowUpRight size={19} />
                        </span>
                      </div>
                    </div>
                  </Link>

                  <div className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-earth-700">
                        Explore collection
                      </p>

                      <p className="text-xs text-muted">
                        {category._count?.products ?? 0} products
                      </p>
                    </div>

                    {category.description ? (
                      <p className="mt-3 line-clamp-3 text-sm leading-7 text-muted">
                        {category.description}
                      </p>
                    ) : (
                      <p className="mt-3 text-sm leading-7 text-muted">
                        Discover products from our {category.name} collection.
                      </p>
                    )}

                    <Link
                      to={`/categories/${category.slug}`}
                      className="group/link mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
                    >
                      Explore category
                      <ArrowRight
                        size={15}
                        className="transition-transform group-hover/link:translate-x-1"
                      />
                    </Link>
                  </div>

                  {children.length > 0 && (
                    <div className="border-t border-brand-900/10 bg-ivory/70 px-6 py-5">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted">
                        Explore subcategories
                      </p>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/categories/${child.slug}`}
                            className="rounded-full border border-brand-900/15 bg-white px-3 py-2 text-xs font-medium text-brand-800 transition hover:border-brand-600 hover:bg-brand-50"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      {/* Closing section */}
      <section className="bg-brand-900 px-6 py-16 text-center text-white sm:px-8 sm:py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-earth-300">
          Made with heritage
        </p>

        <h2 className="mx-auto mt-4 max-w-2xl font-display text-4xl leading-tight sm:text-5xl">
          A tradition worth discovering.
        </h2>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-stone-300">
          Explore the full HimaCraft collection and find something
          inspired by the heart of Nepal.
        </p>

        <Link
          to="/products"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-semibold text-brand-900 transition hover:bg-cream"
        >
          Explore all products
          <ArrowRight size={16} />
        </Link>
      </section>
    </main>
  )
}
