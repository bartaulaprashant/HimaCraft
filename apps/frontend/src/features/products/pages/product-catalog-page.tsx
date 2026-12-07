
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { usePublicCategories } from '../../categories/hooks/use-categories'
import { PublicProductCard } from '../components/public-product-card'
import { usePublicProducts } from '../hook/use-catalog'
import type { CatalogSortBy } from '../types/catalog.types'

const PAGE_SIZE = 12

export function ProductCatalogPage() {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [material, setMaterial] = useState('')
  const [minPriceInput, setMinPriceInput] = useState('')
  const [maxPriceInput, setMaxPriceInput] = useState('')
  const [minPrice, setMinPrice] = useState<number | undefined>()
  const [maxPrice, setMaxPrice] = useState<number | undefined>()
  const [sortBy, setSortBy] = useState<CatalogSortBy>('newest')
  const [page, setPage] = useState(1)

  const {
    data: categories,
    isLoading: isCategoriesLoading,
  } = usePublicCategories()

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = usePublicProducts({
    page,
    limit: PAGE_SIZE,
    search: search || undefined,
    categoryId: categoryId || undefined,
    material: material.trim() || undefined,
    minPrice,
    maxPrice,
    sortBy,
  })

  function applyFilters() {
    const nextMin = minPriceInput.trim()
      ? Number(minPriceInput)
      : undefined
    const nextMax = maxPriceInput.trim()
      ? Number(maxPriceInput)
      : undefined

    if (
      (nextMin !== undefined &&
        (!Number.isInteger(nextMin) || nextMin < 0)) ||
      (nextMax !== undefined &&
        (!Number.isInteger(nextMax) || nextMax < 0)) ||
      (nextMin !== undefined &&
        nextMax !== undefined &&
        nextMin > nextMax)
    ) {
      return
    }

    setSearch(searchInput.trim())
    setMinPrice(nextMin)
    setMaxPrice(nextMax)
    setPage(1)
  }

  function clearFilters() {
    setSearchInput('')
    setSearch('')
    setCategoryId('')
    setMaterial('')
    setMinPriceInput('')
    setMaxPriceInput('')
    setMinPrice(undefined)
    setMaxPrice(undefined)
    setSortBy('newest')
    setPage(1)
  }

  const pagination = data?.pagination

  return (
    <main className="min-h-screen bg-stone-50">
      <header className="border-b border-stone-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link
            to="/"
            className="text-sm font-semibold text-amber-800"
          >
            HimaCraft
          </Link>

          <Link
            to="/categories"
            className="text-sm font-medium text-stone-600 transition hover:text-amber-800"
          >
            Browse categories
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-800">
            The HimaCraft collection
          </p>

          <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
            Explore all products
          </h1>

          <p className="mt-4 leading-7 text-stone-600">
            Discover authentic Nepali Pashmina, traditional
            handicrafts, and unique products made by local artisans.
          </p>
        </div>

        <section className="mt-10 rounded-2xl border border-stone-200 bg-white p-5">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              applyFilters()
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label
                  htmlFor="catalog-search"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Search products
                </label>
                <input
                  id="catalog-search"
                  type="search"
                  value={searchInput}
                  onChange={(event) =>
                    setSearchInput(event.target.value)
                  }
                  placeholder="Search by product name..."
                  className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-category"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Category
                </label>
                <select
                  id="catalog-category"
                  value={categoryId}
                  onChange={(event) => {
                    setCategoryId(event.target.value)
                    setPage(1)
                  }}
                  disabled={isCategoriesLoading}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                >
                  <option value="">All categories</option>
                  {categories?.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="catalog-material"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Material
                </label>
                <input
                  id="catalog-material"
                  type="text"
                  value={material}
                  onChange={(event) => setMaterial(event.target.value)}
                  placeholder="e.g. Pashmina"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-min-price"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Minimum price (NPR)
                </label>
                <input
                  id="catalog-min-price"
                  type="number"
                  min="0"
                  step="1"
                  value={minPriceInput}
                  onChange={(event) =>
                    setMinPriceInput(event.target.value)
                  }
                  placeholder="No minimum"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-max-price"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Maximum price (NPR)
                </label>
                <input
                  id="catalog-max-price"
                  type="number"
                  min="0"
                  step="1"
                  value={maxPriceInput}
                  onChange={(event) =>
                    setMaxPriceInput(event.target.value)
                  }
                  placeholder="No maximum"
                  className="w-full rounded-lg border border-stone-300 px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                />
              </div>

              <div>
                <label
                  htmlFor="catalog-sort"
                  className="mb-2 block text-sm font-medium text-stone-700"
                >
                  Sort by
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value as CatalogSortBy)
                    setPage(1)
                  }}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-800"
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-3">
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-700"
              >
                Apply filters
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-stone-500"
              >
                Clear filters
              </button>
            </div>
          </form>
        </section>

        <section className="mt-10">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-stone-900">
                Products
              </h2>
              {pagination && (
                <p className="mt-1 text-sm text-stone-500">
                  {pagination.total} products found
                </p>
              )}
            </div>

            {isFetching && !isLoading && (
              <p className="text-sm text-stone-500">
                Updating results...
              </p>
            )}
          </div>

          {isLoading && (
            <p className="py-16 text-center text-sm text-stone-500">
              Loading products...
            </p>
          )}

          {isError && (
            <div className="rounded-xl border border-red-200 bg-white p-6">
              <p className="text-sm text-red-700">
                {error instanceof Error
                  ? error.message
                  : 'Unable to load products.'}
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

          {!isLoading && !isError && data?.products.length === 0 && (
            <div className="rounded-xl border border-stone-200 bg-white px-6 py-16 text-center">
              <h3 className="text-lg font-semibold text-stone-900">
                No products found
              </h3>
              <p className="mt-2 text-sm text-stone-500">
                Try changing your search or filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 text-sm font-semibold text-amber-800 hover:text-amber-900"
              >
                Clear all filters
              </button>
            </div>
          )}

          {!isLoading && !isError && data && data.products.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.products.map((product) => (
                <PublicProductCard
                  key={product.id}
                  product={product}
                />
              ))}
            </div>
          )}

          {pagination && pagination.totalPages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || isFetching}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-stone-600">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-stone-500 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </section>
    </main>
  )
}
