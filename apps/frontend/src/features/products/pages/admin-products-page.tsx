import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";

import { useAdminProducts } from "../hook/use-products";

import type {
  AdminProductListParams,
  Product,
  ProductSortBy,
  ProductStatus,
} from "../types/product.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getStatusClasses(status: ProductStatus): string {
  switch (status) {
    case "ACTIVE":
      return "bg-green-100 text-green-800";
    case "DRAFT":
      return "bg-amber-100 text-amber-800";
    case "ARCHIVED":
      return "bg-stone-100 text-stone-600";
  }
}

function ProductCard({ product }: { product: Product }) {
  const primaryImage = product.images[0];

  return (
    <article className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="aspect-[16/9] bg-stone-100">
        {primaryImage ? (
          <img
            src={primaryImage.url}
            alt={primaryImage.altText ?? product.name}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-stone-400">
            No image available
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <h2 className="font-semibold text-stone-900">{product.name}</h2>

          <span
            className={`rounded-full px-3 py-1 text-xs font-semibold ${getStatusClasses(product.status)}`}
          >
            {product.status}
          </span>
        </div>

        <p className="mt-1 text-xs text-stone-500">/{product.slug}</p>

        <p className="mt-3 text-sm text-stone-600">
          Category: {product.category.name}
        </p>

        <p className="mt-1 text-sm text-stone-600">
          Artisan: {product.artisan?.name ?? "Not assigned"}
        </p>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 border-t border-stone-100 pt-4 text-xs text-stone-500">
          <span>Variants: {product._count.variants}</span>
          <span>Images: {product._count.images}</span>
          <span>{product.isFeatured ? "Featured" : "Not featured"}</span>
        </div>

        <div className="mt-4 border-t border-stone-100 pt-4">
          <Link
            to={`/admin/products/${product.id}/edit`}
            className="text-sm font-semibold text-amber-800 hover:text-amber-900"
          >
            Edit product →
          </Link>
        </div>
      </div>
    </article>
  );
}

export function AdminProductsPage() {
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<ProductStatus | "">("");
  const [sortBy, setSortBy] = useState<ProductSortBy>("newest");
  const [page, setPage] = useState(1);

  const params: AdminProductListParams = {
    page,
    limit: 12,
    search: search || undefined,
    status: status || undefined,
    sortBy,
  };

  const productsQuery = useAdminProducts(params);

  const products = productsQuery.data?.products ?? [];
  const pagination = productsQuery.data?.pagination;

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleStatusChange(value: string) {
    setStatus(value as ProductStatus | "");
    setPage(1);
  }

  function handleSortChange(value: string) {
    setSortBy(value as ProductSortBy);
    setPage(1);
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <Link
            to="/"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to home
          </Link>

          <Link
            to="/admin/products/new"
            className="rounded-lg bg-gray-900 ml-4 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
          >
            Add product
          </Link>

          <div className="mt-5">
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
              Product management
            </h1>

            <p className="mt-2 text-sm text-stone-600">
              Browse and manage your product catalog.
            </p>
          </div>
        </div>

        <section className="mb-6 rounded-xl border border-stone-200 bg-white p-5">
          <form
            onSubmit={handleSearch}
            className="flex flex-col gap-4 md:flex-row"
          >
            <div className="flex-1">
              <label
                htmlFor="product-search"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Search products
              </label>

              <input
                id="product-search"
                type="search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search by product name..."
                className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-amber-700 focus:ring-2 focus:ring-amber-100"
              />
            </div>

            <div className="flex items-end gap-2">
              <button
                type="submit"
                className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Search
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setSearch("");
                  setPage(1);
                }}
                className="rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50"
              >
                Clear
              </button>
            </div>
          </form>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="product-status"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Status
              </label>

              <select
                id="product-status"
                value={status}
                onChange={(event) => handleStatusChange(event.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-700"
              >
                <option value="">All statuses</option>
                <option value="DRAFT">Draft</option>
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="product-sort"
                className="mb-2 block text-sm font-medium text-stone-700"
              >
                Sort by
              </label>

              <select
                id="product-sort"
                value={sortBy}
                onChange={(event) => handleSortChange(event.target.value)}
                className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-700"
              >
                <option value="newest">Newest first</option>
                <option value="name_asc">Name: A–Z</option>
                <option value="name_desc">Name: Z–A</option>
              </select>
            </div>
          </div>
        </section>

        {productsQuery.isPending && (
          <p className="py-8 text-center text-sm text-stone-500">
            Loading products...
          </p>
        )}

        {productsQuery.isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(productsQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void productsQuery.refetch()}
              className="mt-4 text-sm font-semibold text-stone-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {productsQuery.isSuccess && products.length === 0 && (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-stone-900">No products found</h2>

            <p className="mt-2 text-sm text-stone-600">
              Try changing your search or filters.
            </p>
          </div>
        )}

        {productsQuery.isSuccess && products.length > 0 && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-stone-600">
                {pagination?.total ?? 0}{" "}
                {(pagination?.total ?? 0) === 1 ? "product" : "products"} found
              </p>

              <p className="text-sm text-stone-500">
                Page {pagination?.page} of {pagination?.totalPages}
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={!pagination?.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-stone-600">
                {pagination?.page} / {pagination?.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination?.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
