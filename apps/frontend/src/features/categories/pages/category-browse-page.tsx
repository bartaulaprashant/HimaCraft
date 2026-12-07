import { Link } from 'react-router-dom'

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
    <main className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto max-w-7xl px-6 py-5">
          <Link
            to="/"
            className="text-sm font-semibold text-amber-800"
          >
            HimaCraft
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-800">
            Explore HimaCraft
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            Shop by category
          </h1>

          <p className="mt-4 leading-7 text-stone-600">
            Explore authentic Nepali Pashmina, traditional
            handicrafts, and products made by local artisans.
          </p>
        </div>

        {isLoading && (
          <p className="mt-12 text-sm text-stone-500">
            Loading categories...
          </p>
        )}

        {isError && (
          <div className="mt-12 rounded-xl border border-red-200 bg-white p-6">
            <p className="text-sm text-red-700">
              {error instanceof Error
                ? error.message
                : 'Unable to load categories.'}
            </p>

            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        )}

        {!isLoading && !isError && parentCategories.length === 0 && (
          <p className="mt-12 text-stone-500">
            No categories are available yet.
          </p>
        )}

        {!isLoading && !isError && parentCategories.length > 0 && (
          <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {parentCategories.map((category) => {
              const children =
                categories?.filter(
                  (item) => item.parentId === category.id,
                ) ?? []

              return (
                <article
                  key={category.id}
                  className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
                >
                  <Link
                    to={`/categories/${category.slug}`}
                    className="group block"
                  >
                    <div className="aspect-[16/10] overflow-hidden bg-stone-100">
                      {category.imageUrl ? (
                        <img
                          src={category.imageUrl}
                          alt={category.name}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-sm text-stone-400">
                          Explore collection
                        </div>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-4">
                        <h2 className="text-xl font-semibold text-stone-900">
                          {category.name}
                        </h2>

                        <span className="shrink-0 text-xs text-stone-500">
                          {category._count?.products ?? 0} products
                        </span>
                      </div>

                      {category.description && (
                        <p className="mt-2 line-clamp-2 text-sm leading-6 text-stone-600">
                          {category.description}
                        </p>
                      )}

                      <span className="mt-4 inline-block text-sm font-semibold text-amber-800">
                        Explore category →
                      </span>
                    </div>
                  </Link>

                  {children.length > 0 && (
                    <div className="border-t border-stone-100 px-5 py-4">
                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-stone-500">
                        Subcategories
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/categories/${child.slug}`}
                            className="rounded-full border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:border-amber-800 hover:text-amber-800"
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
    </main>
  )
}