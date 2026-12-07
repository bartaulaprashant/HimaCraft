import {  useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { usePublicCategory } from '../hooks/use-categories'
import { usePublicProducts } from '../../products/hook/use-catalog'
import { PublicProductCard } from '../../products/components/public-product-card'
import type { CatalogSortBy } from '../../products/types/catalog.types'

const PAGE_SIZE = 12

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
  } =  usePublicProducts(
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
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center text-stone-500">
        Loading category...
      </main>
    )
  }

  if (isCategoryError || !category) {
    return (
      <main className="min-h-screen bg-stone-50 px-6 py-20 text-center">
        <h1 className="text-2xl font-semibold text-stone-900">
          Unable to load category
        </h1>

        <p className="mt-3 text-sm text-red-700">
          {categoryError instanceof Error
            ? categoryError.message
            : 'This category may not exist or is unavailable.'}
        </p>

        <button
          type="button"
          onClick={() => void refetchCategory()}
          className="mt-6 rounded-lg bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Try again
        </button>

        <div className="mt-5">
          <Link
            to="/categories"
            className="text-sm font-medium text-amber-800"
          >
            Browse all categories
          </Link>
        </div>
      </main>
    )
  }

  const products = productData?.products ?? []
  const pagination = productData?.pagination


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

          <span className="mx-3 text-stone-300">/</span>

          <Link
            to="/categories"
            className="text-sm text-stone-600 hover:text-amber-800"
          >
            Categories
          </Link>

          <span className="mx-3 text-stone-300">/</span>

          <span className="text-sm font-medium text-stone-900">
            {category.name}
          </span>
        </div>
      </header>

      <section className="mx-auto max-w-7xl px-6 py-12">
        <div className="grid gap-8 md:grid-cols-[1fr_320px] md:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-amber-800">
              HimaCraft collection
            </p>

            <h1 className="mt-3 text-4xl font-semibold tracking-tight text-stone-900">
              {category.name}
            </h1>

            {category.description && (
              <p className="mt-4 max-w-2xl leading-7 text-stone-600">
                {category.description}
              </p>
            )}

            <p className="mt-4 text-sm text-stone-500">
              {category._count?.products ?? 0} products in this category
            </p>
          </div>

          {category.imageUrl && (
            <div className="aspect-[16/10] overflow-hidden rounded-2xl bg-stone-100">
              <img
                src={category.imageUrl}
                alt={category.name}
                className="h-full w-full object-cover"
              />
            </div>
          )}
        </div>

        {category.children && category.children.length > 0 && (
          <div className="mt-10 border-y border-stone-200 py-6">
            <h2 className="text-sm font-semibold text-stone-900">
              Explore subcategories
            </h2>

            <div className="mt-4 flex flex-wrap gap-3">
              {category.children.map((child) => (
                <Link
                  key={child.id}
                  to={`/categories/${child.slug}`}
                  className="rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 transition hover:border-amber-800 hover:text-amber-800"
                >
                  {child.name}
                </Link>
              ))}
            </div>
          </div>
        )}

        <section className="mt-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-stone-900">
                Products
              </h2>

              <p className="mt-1 text-sm text-stone-500">
                Discover products in {category.name}
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <form
                onSubmit={handleSearch}
                className="flex gap-2"
              >
                <input
                  type="search"
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="Search products..."
                  className="min-w-0 rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm outline-none focus:border-amber-800 sm:w-56"
                />

                <button
                  type="submit"
                  className="rounded-lg bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-stone-800"
                >
                  Search
                </button>
              </form>

              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value as CatalogSortBy)
                  setPage(1)
                }}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-700 outline-none focus:border-amber-800"
                aria-label="Sort products"
              >
                <option value="newest">Newest</option>
                <option value="price_asc">Price: low to high</option>
                <option value="price_desc">Price: high to low</option>
                <option value="name_asc">Name: A to Z</option>
                <option value="name_desc">Name: Z to A</option>
              </select>
            </div>
          </div>

          {isProductsLoading && (
            <p className="mt-10 text-sm text-stone-500">
              Loading products...
            </p>
          )}

          {isProductsError && (
            <div className="mt-8 rounded-xl border border-red-200 bg-white p-6">
              <p className="text-sm text-red-700">
                {productsError instanceof Error
                  ? productsError.message
                  : 'Unable to load products.'}
              </p>

              <button
                type="button"
                onClick={() => void refetchProducts()}
                className="mt-4 rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white"
              >
                Try again
              </button>
            </div>
          )}

          {!isProductsLoading && !isProductsError && products.length === 0 && (
            <div className="mt-10 rounded-2xl border border-stone-200 bg-white px-6 py-16 text-center">
              <h3 className="text-lg font-semibold text-stone-900">
                No products found
              </h3>

              <p className="mt-2 text-sm text-stone-500">
                Try another search or explore a different category.
              </p>
            </div>
          )}

          {!isProductsError && products.length > 0 && (
            <>
              <div
                className={`mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 ${
                  isPlaceholderData ? 'opacity-60' : ''
                }`}
              >
                {products.map((product) => (
                  <PublicProductCard
                    key={product.id}
                    product={product}
                  />
                ))}
              </div>

              {pagination && pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-5">
                  <button
                    type="button"
                    disabled={!pagination.hasPreviousPage || isPlaceholderData}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>

                  <span className="text-sm text-stone-600">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>

                  <button
                    type="button"
                    disabled={!pagination.hasNextPage || isPlaceholderData}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </section>
      </section>
    </main>
  )
  
}