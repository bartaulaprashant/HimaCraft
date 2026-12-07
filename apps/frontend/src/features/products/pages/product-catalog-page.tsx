
import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react'

import { usePublicCategories } from '../../categories/hooks/use-categories'
import { PublicProductCard } from '../components/public-product-card'
import { usePublicProducts } from '../hook/use-catalog'
import type { CatalogSortBy } from '../types/catalog.types'

const PAGE_SIZE = 12

const inputClass =
  'w-full rounded-xl border border-brand-900/15 bg-ivory px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10 disabled:cursor-not-allowed disabled:opacity-60'

const labelClass =
  'mb-2 block text-xs font-semibold uppercase tracking-wider text-brand-800'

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
  const [filterError, setFilterError] = useState('')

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
        (!Number.isInteger(nextMax) || nextMax < 0))
    ) {
      setFilterError('Enter valid non-negative whole-number prices.')
      return
    }

    if (
      nextMin !== undefined &&
      nextMax !== undefined &&
      nextMin > nextMax
    ) {
      setFilterError('Minimum price cannot exceed maximum price.')
      return
    }

    setFilterError('')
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
    setFilterError('')
    setPage(1)
  }

  const pagination = data?.pagination

  const hasActiveFilters = Boolean(
    search ||
    categoryId ||
    material.trim() ||
    minPrice !== undefined ||
    maxPrice !== undefined,
  )

  return (
    <main className="min-h-screen bg-ivory">
      {/* Page introduction */}
      <section className="border-b border-brand-900/10 bg-cream">
        <div className="mx-auto max-w-7xl px-6 py-14 sm:px-8 sm:py-20">
          <div className="max-w-3xl">
            <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
              <span className="h-px w-8 bg-earth-600" />
              The HimaCraft collection
            </div>

            <h1 className="mt-5 font-display text-5xl font-medium leading-tight text-brand-900 sm:text-6xl lg:text-7xl">
              Discover something
              <span className="block italic text-earth-600">
                meaningful.
              </span>
            </h1>

            <p className="mt-5 max-w-2xl text-sm leading-7 text-muted sm:text-base sm:leading-8">
              Explore authentic Nepali Pashmina, traditional handicrafts,
              and distinctive pieces made with care by local artisans.
            </p>

            <Link
              to="/categories"
              className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-brand-800 transition hover:text-earth-700"
            >
              Explore our collections
              <ArrowRight
                size={16}
                className="transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-10 sm:px-8 sm:py-14">
        {/* Filters */}
        <section className="overflow-hidden rounded-2xl border border-brand-900/10 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-900/10 px-5 py-4 sm:px-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-50 text-brand-800">
                <SlidersHorizontal size={17} />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-brand-900">
                  Find your perfect piece
                </h2>
                <p className="mt-0.5 text-xs text-muted">
                  Refine the collection using the filters below
                </p>
              </div>
            </div>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-earth-700 transition hover:text-earth-600"
              >
                <X size={14} />
                Clear all
              </button>
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault()
              applyFilters()
            }}
            className="p-5 sm:p-6"
          >
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              <div className="sm:col-span-2">
                <label htmlFor="catalog-search" className={labelClass}>
                  Search products
                </label>
                <div className="relative">
                  <Search
                    size={17}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                  />
                  <input
                    id="catalog-search"
                    type="search"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="What are you looking for?"
                    className={`${inputClass} pl-11`}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="catalog-category" className={labelClass}>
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
                  className={inputClass}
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
                <label htmlFor="catalog-material" className={labelClass}>
                  Material
                </label>
                <input
                  id="catalog-material"
                  type="text"
                  value={material}
                  onChange={(event) => setMaterial(event.target.value)}
                  placeholder="e.g. Pashmina"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="catalog-min-price" className={labelClass}>
                  Minimum price (NPR)
                </label>
                <input
                  id="catalog-min-price"
                  type="number"
                  min="0"
                  step="1"
                  value={minPriceInput}
                  onChange={(event) => setMinPriceInput(event.target.value)}
                  placeholder="No minimum"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="catalog-max-price" className={labelClass}>
                  Maximum price (NPR)
                </label>
                <input
                  id="catalog-max-price"
                  type="number"
                  min="0"
                  step="1"
                  value={maxPriceInput}
                  onChange={(event) => setMaxPriceInput(event.target.value)}
                  placeholder="No maximum"
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="catalog-sort" className={labelClass}>
                  Sort products
                </label>
                <select
                  id="catalog-sort"
                  value={sortBy}
                  onChange={(event) => {
                    setSortBy(event.target.value as CatalogSortBy)
                    setPage(1)
                  }}
                  className={inputClass}
                >
                  <option value="newest">Newest first</option>
                  <option value="price_asc">Price: low to high</option>
                  <option value="price_desc">Price: high to low</option>
                  <option value="name_asc">Name: A to Z</option>
                  <option value="name_desc">Name: Z to A</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-900 px-5 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
                >
                  <Search size={16} />
                  Apply filters
                </button>
              </div>
            </div>

            {filterError && (
              <p role="alert" className="mt-4 text-sm text-red-700">
                {filterError}
              </p>
            )}
          </form>
        </section>

        {/* Product results */}
        <section className="mt-12">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-700">
                Curated for discovery
              </p>
              <h2 className="mt-2 font-display text-4xl text-brand-900 sm:text-5xl">
                Our products
              </h2>
              {pagination && (
                <p className="mt-2 text-sm text-muted">
                  {pagination.total} products found
                </p>
              )}
            </div>

            {isFetching && !isLoading && (
              <p
                role="status"
                className="text-xs font-medium text-brand-700"
              >
                Updating results...
              </p>
            )}
          </div>

          {isLoading && (
            <div
              className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
              aria-label="Loading products"
            >
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="animate-pulse overflow-hidden rounded-2xl bg-white"
                >
                  <div className="aspect-[4/3] bg-cream" />
                  <div className="space-y-3 p-5">
                    <div className="h-3 w-1/3 rounded bg-cream" />
                    <div className="h-5 w-3/4 rounded bg-cream" />
                    <div className="h-3 w-1/2 rounded bg-cream" />
                    <div className="h-4 w-1/3 rounded bg-cream" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <h3 className="font-display text-2xl text-brand-900">
                We couldn't load the products
              </h3>
              <p className="mt-2 text-sm text-muted">
                {error instanceof Error
                  ? error.message
                  : 'Unable to load products.'}
              </p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-5 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
              >
                Try again
              </button>
            </div>
          )}

          {!isLoading && !isError && data?.products.length === 0 && (
            <div className="rounded-2xl border border-brand-900/10 bg-white px-6 py-16 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-brand-800">
                <Search size={23} />
              </div>
              <h3 className="mt-5 font-display text-3xl text-brand-900">
                No pieces found
              </h3>
              <p className="mt-2 text-sm text-muted">
                Try changing your search or adjusting your filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full border border-brand-900/20 px-6 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-50"
              >
                Clear all filters
              </button>
            </div>
          )}

          {!isLoading && !isError && data && data.products.length > 0 && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.products.map((product) => (
                <PublicProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <nav
              aria-label="Product pagination"
              className="mt-12 flex flex-wrap items-center justify-center gap-4 border-t border-brand-900/10 pt-8"
            >
              <button
                type="button"
                disabled={!pagination.hasPreviousPage || isFetching}
                onClick={() =>
                  setPage((current) => Math.max(1, current - 1))
                }
                className="inline-flex items-center gap-2 rounded-full border border-brand-900/15 px-5 py-2.5 text-sm font-medium text-brand-900 transition hover:border-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              <span className="text-sm text-muted">
                Page{' '}
                <strong className="font-semibold text-brand-900">
                  {pagination.page}
                </strong>{' '}
                of {pagination.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination.hasNextPage || isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="inline-flex items-center gap-2 rounded-full border border-brand-900/15 px-5 py-2.5 text-sm font-medium text-brand-900 transition hover:border-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </nav>
          )}
        </section>
      </section>
    </main>
  )
}
