
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  Search,
} from 'lucide-react'

import { usePublicCategory } from '../hooks/use-categories'
import { usePublicProducts } from '../../products/hook/use-catalog'
import { PublicProductCard } from '../../products/components/public-product-card'
import type { CatalogSortBy } from '../../products/types/catalog.types'

const PAGE_SIZE = 12

const inputClass =
  'w-full rounded-xl border border-brand-900/15 bg-white px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 focus:border-brand-600 focus:ring-2 focus:ring-brand-600/10'

export function CategoryDetailPage() {
  const { slug = '' } = useParams()

  return <CategoryDetailContent key={slug} slug={slug} />
}

function CategoryDetailContent({ slug }: { slug: string }) {
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState<CatalogSortBy>('newest')
  const [page, setPage] = useState(1)

  const {
    data: category,
    isLoading: isCategoryLoading,
    isError: isCategoryError,
    error: categoryError,
    refetch: refetchCategory,
  } = usePublicCategory(slug)

  const {
    data: productData,
    isLoading: isProductsLoading,
    isError: isProductsError,
    error: productsError,
    refetch: refetchProducts,
    isPlaceholderData,
  } = usePublicProducts(
    {
      ...(category ? { categoryId: category.id } : {}),
      page,
      limit: PAGE_SIZE,
      sortBy,
      ...(search ? { search } : {}),
    },
    Boolean(category),
  )

  function handleSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPage(1)
    setSearch(searchInput.trim())
  }

  if (isCategoryLoading) {
    return (
      <main className="min-h-screen bg-ivory">
        <div className="mx-auto max-w-7xl px-6 py-20 sm:px-8">
          <div className="animate-pulse space-y-5">
            <div className="h-3 w-40 rounded bg-cream" />
            <div className="h-12 max-w-xl rounded bg-cream" />
            <div className="h-4 max-w-2xl rounded bg-cream" />
            <div className="mt-10 aspect-[16/7] rounded-2xl bg-cream" />
          </div>
        </div>
      </main>
    )
  }

  if (isCategoryError || !category) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-ivory px-6 py-20">
        <div className="w-full max-w-lg rounded-2xl border border-brand-900/10 bg-white p-8 text-center">
          <h1 className="font-display text-3xl text-brand-900">
            We couldn't find this collection
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted">
            {categoryError instanceof Error
              ? categoryError.message
              : 'This category may not exist or is currently unavailable.'}
          </p>

          <button
            type="button"
            onClick={() => void refetchCategory()}
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
          >
            <RefreshCw size={15} />
            Try again
          </button>

          <div className="mt-5">
            <Link
              to="/categories"
              className="text-sm font-semibold text-earth-700 hover:text-earth-600"
            >
              Browse all categories
            </Link>
          </div>
        </div>
      </main>
    )
  }

  const products = productData?.products ?? []
  const pagination = productData?.pagination

  return (
    <main className="min-h-screen bg-ivory">
      {/* Breadcrumb */}
      <div className="border-b border-brand-900/10 bg-white">
        <nav
          aria-label="Breadcrumb"
          className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-6 py-4 text-xs sm:px-8"
        >
          <Link
            to="/"
            className="text-muted transition hover:text-brand-800"
          >
            Home
          </Link>
          <span className="text-brand-900/25">/</span>
          <Link
            to="/categories"
            className="text-muted transition hover:text-brand-800"
          >
            Collections
          </Link>
          <span className="text-brand-900/25">/</span>
          <span className="font-semibold text-brand-900">
            {category.name}
          </span>
        </nav>
      </div>

      {/* Category hero */}
      <section className="bg-cream">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-6 py-12 sm:px-8 sm:py-16 lg:grid-cols-[1fr_0.85fr] lg:gap-16">
          <div>
            <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em] text-earth-700">
              <span className="h-px w-8 bg-earth-600" />
              HimaCraft collection
            </p>

            <h1 className="mt-5 font-display text-5xl font-medium leading-tight text-brand-900 sm:text-6xl lg:text-7xl">
              {category.name}
            </h1>

            {category.description && (
              <p className="mt-5 max-w-xl text-sm leading-8 text-muted sm:text-base">
                {category.description}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <div>
                <p className="font-display text-3xl text-brand-900">
                  {category._count?.products ?? 0}
                </p>
                <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                  Products
                </p>
              </div>

              {category.children && category.children.length > 0 && (
                <>
                  <span className="h-10 w-px bg-brand-900/15" />
                  <div>
                    <p className="font-display text-3xl text-brand-900">
                      {category.children.length}
                    </p>
                    <p className="mt-1 text-xs uppercase tracking-wider text-muted">
                      Subcategories
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {category.imageUrl ? (
            <div className="relative">
              <div className="absolute -right-3 -top-3 h-24 w-24 rounded-full border border-earth-500/30 sm:-right-5 sm:-top-5 sm:h-32 sm:w-32" />
              <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-ivory shadow-lg">
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          ) : (
            <div className="flex aspect-[5/4] items-center justify-center rounded-2xl bg-gradient-to-br from-brand-100 via-ivory to-earth-100">
              <span className="font-display text-4xl italic text-brand-800">
                {category.name}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* Subcategories */}
      {category.children && category.children.length > 0 && (
        <section className="border-b border-brand-900/10 bg-white">
          <div className="mx-auto max-w-7xl px-6 py-7 sm:px-8">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-700">
              Explore more
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  to={`/categories/${child.slug}`}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-900/15 bg-ivory px-4 py-2.5 text-sm font-medium text-brand-800 transition hover:border-brand-600 hover:bg-brand-50"
                >
                  {child.name}
                  <ArrowUpRightIcon />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Products */}
      <section className="mx-auto max-w-7xl px-6 py-14 sm:px-8 sm:py-20">
        <div className="flex flex-col gap-6 border-b border-brand-900/10 pb-7 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-earth-700">
              Find your favourite
            </p>
            <h2 className="mt-2 font-display text-4xl text-brand-900 sm:text-5xl">
              Explore the collection
            </h2>
            <p className="mt-2 text-sm text-muted">
              Discover products in {category.name}
            </p>
            {pagination && (
              <p className="mt-1 text-xs text-muted">
                {pagination.total} products found
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <form
              onSubmit={handleSearch}
              className="flex min-w-0 gap-2"
            >
              <label htmlFor="category-product-search" className="sr-only">
                Search products in this category
              </label>
              <input
                id="category-product-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search this collection..."
                className={`${inputClass} min-w-0 sm:w-64`}
              />

              <button
                type="submit"
                aria-label="Search products"
                className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-900 px-4 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
              >
                <Search size={16} />
                <span className="hidden sm:inline">Search</span>
              </button>
            </form>

            <label className="sr-only" htmlFor="category-product-sort">
              Sort products
            </label>
            <select
              id="category-product-sort"
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as CatalogSortBy)
                setPage(1)
              }}
              className={`${inputClass} sm:w-52`}
            >
              <option value="newest">Newest first</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="name_asc">Name: A to Z</option>
              <option value="name_desc">Name: Z to A</option>
            </select>
          </div>
        </div>

        {isProductsLoading && (
          <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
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
                </div>
              </div>
            ))}
          </div>
        )}

        {isProductsError && (
          <div className="mt-9 rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h3 className="font-display text-2xl text-brand-900">
              Unable to load products
            </h3>
            <p className="mt-2 text-sm text-red-700">
              {productsError instanceof Error
                ? productsError.message
                : 'Something went wrong while loading products.'}
            </p>
            <button
              type="button"
              onClick={() => void refetchProducts()}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand-900 px-6 py-3 text-sm font-semibold !text-white transition hover:bg-brand-700"
            >
              <RefreshCw size={15} />
              Try again
            </button>
          </div>
        )}

        {!isProductsLoading && !isProductsError && products.length === 0 && (
          <div className="mt-9 rounded-2xl border border-brand-900/10 bg-white px-6 py-16 text-center">
            <h3 className="font-display text-3xl text-brand-900">
              No products found
            </h3>
            <p className="mt-3 text-sm text-muted">
              Try another search or explore a different collection.
            </p>
            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('')
                  setSearch('')
                  setPage(1)
                }}
                className="mt-6 rounded-full border border-brand-900/20 px-6 py-3 text-sm font-semibold text-brand-900 transition hover:bg-brand-50"
              >
                Clear search
              </button>
            )}
          </div>
        )}

        {!isProductsError && products.length > 0 && (
          <>
            <div
              className={`mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
                isPlaceholderData ? 'opacity-60' : ''
              }`}
            >
              {products.map((product) => (
                <PublicProductCard key={product.id} product={product} />
              ))}
            </div>

            {pagination && pagination.totalPages > 1 && (
              <nav
                aria-label="Product pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-4 border-t border-brand-900/10 pt-8"
              >
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage || isPlaceholderData}
                  onClick={() => setPage((current) => Math.max(1, current - 1))}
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
                  disabled={!pagination.hasNextPage || isPlaceholderData}
                  onClick={() => setPage((current) => current + 1)}
                  className="inline-flex items-center gap-2 rounded-full border border-brand-900/15 px-5 py-2.5 text-sm font-medium text-brand-900 transition hover:border-brand-700 hover:bg-brand-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight size={16} />
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </main>
  )
}

function ArrowUpRightIcon() {
  return <ArrowRight size={14} className="-rotate-45" aria-hidden="true" />
}
