
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Image as ImageIcon,
  Package,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";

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
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15";
    case "DRAFT":
      return "bg-amber-50 text-amber-700 ring-1 ring-amber-600/15";
    case "ARCHIVED":
      return "bg-stone-100 text-stone-600 ring-1 ring-stone-500/15";
  }
}


function ProductCard({ product }: { product: Product }) {
  const primaryImage = product.images[0];

  return (
    <article className="group overflow-hidden rounded-xl border border-stone-200/80 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-brand-200 hover:shadow-lg hover:shadow-stone-900/[0.05]">
      <Link
        to={`/admin/products/${product.id}/edit`}
        className="relative block overflow-hidden bg-[#f1efe9]"
      >
        <div className="aspect-[16/10] overflow-hidden">
          {primaryImage ? (
            <img
              src={primaryImage.url}
              alt={primaryImage.altText ?? product.name}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-stone-400">
              <ImageIcon size={25} strokeWidth={1.3} />
              <span className="text-xs">No product image</span>
            </div>
          )}
        </div>

        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${getStatusClasses(product.status)}`}
        >
          {product.status}
        </span>

        {product.isFeatured && (
          <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold text-amber-800 shadow-sm backdrop-blur">
            <Sparkles size={11} />
            Featured
          </span>
        )}
      </Link>

      <div className="p-4">
        <div className="min-w-0">
          <p className="mb-1 truncate text-[10px] font-semibold uppercase tracking-[0.13em] text-stone-400">
            {product.category.name}
          </p>

          <h2 className="truncate text-sm font-semibold text-stone-900 transition group-hover:text-brand-800">
            {product.name}
          </h2>

          <p className="mt-0.5 truncate text-[11px] text-stone-400">
            /{product.slug}
          </p>
        </div>

        <div className="mt-3 flex items-center gap-2 border-t border-stone-100 pt-3">
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-800">
            <Package size={14} />
          </div>

          <div className="min-w-0">
            <p className="text-[9px] font-medium uppercase tracking-wider text-stone-400">
              Artisan
            </p>
            <p className="truncate text-xs font-medium text-stone-700">
              {product.artisan?.name ?? "Not assigned"}
            </p>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-2 gap-3 border-t border-stone-100 pt-3">
          <div>
            <p className="text-base font-semibold tabular-nums text-stone-900">
              {product._count.variants}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-stone-400">
              Variants
            </p>
          </div>

          <div>
            <p className="text-base font-semibold tabular-nums text-stone-900">
              {product._count.images}
            </p>
            <p className="text-[9px] uppercase tracking-wider text-stone-400">
              Images
            </p>
          </div>
        </div>

        <Link
          to={`/admin/products/${product.id}/edit`}
          className="mt-3 flex items-center justify-between rounded-lg bg-stone-50 px-3 py-2.5 text-xs font-semibold text-stone-700 transition hover:bg-brand-50 hover:text-brand-900"
        >
          Manage product
          <ArrowRight
            size={14}
            className="transition group-hover:translate-x-1"
          />
        </Link>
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

  function clearFilters() {
    setSearchInput("");
    setSearch("");
    setStatus("");
    setSortBy("newest");
    setPage(1);
  }

  return (
    <div className="min-h-screen px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-[1500px]">
        {/* Page heading */}
        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              Catalog management
            </p>

            <h1 className="font-serif text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
              Products
            </h1>

            <p className="mt-2 max-w-lg text-sm leading-6 text-stone-500">
              Manage your handcrafted collection, product details, and
              catalog visibility.
            </p>
          </div>

          <Link
            to="/admin/products/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-brand-900 px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-brand-800 hover:shadow-md"
          >
            <Plus size={17} />
            Add product
          </Link>
        </div>

        {/* Search and filters */}
        <section className="mb-7 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center gap-2">
            <SlidersHorizontal size={16} className="text-brand-800" />
            <h2 className="text-sm font-semibold text-stone-800">
              Find products
            </h2>
          </div>

          <form onSubmit={handleSearch}>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
              <div className="min-w-0 flex-1">
                <label
                  htmlFor="product-search"
                  className="mb-2 block text-xs font-semibold text-stone-600"
                >
                  Search catalog
                </label>

                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                  />

                  <input
                    id="product-search"
                    type="search"
                    value={searchInput}
                    onChange={(event) => setSearchInput(event.target.value)}
                    placeholder="Search by product name..."
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/70 py-3 pl-11 pr-4 text-sm text-stone-800 outline-none transition placeholder:text-stone-400 focus:border-brand-500 focus:bg-white focus:ring-4 focus:ring-brand-50"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-stone-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-stone-800"
              >
                Search
              </button>

              <button
                type="button"
                onClick={clearFilters}
                className="rounded-xl border border-stone-200 px-5 py-3 text-sm font-semibold text-stone-600 transition hover:bg-stone-50"
              >
                Reset
              </button>
            </div>

            <div className="mt-5 grid gap-4 border-t border-stone-100 pt-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="product-status"
                  className="mb-2 block text-xs font-semibold text-stone-600"
                >
                  Product status
                </label>

                <select
                  id="product-status"
                  value={status}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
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
                  className="mb-2 block text-xs font-semibold text-stone-600"
                >
                  Sort products
                </label>

                <select
                  id="product-sort"
                  value={sortBy}
                  onChange={(event) => handleSortChange(event.target.value)}
                  className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-700 outline-none transition focus:border-brand-500 focus:ring-4 focus:ring-brand-50"
                >
                  <option value="newest">Newest first</option>
                  <option value="name_asc">Name: A–Z</option>
                  <option value="name_desc">Name: Z–A</option>
                </select>
              </div>
            </div>
          </form>
        </section>

        {/* Loading */}
        {productsQuery.isPending && (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 6 }).map((_, index) => (
              <div
                key={index}
                className="overflow-hidden rounded-2xl border border-stone-200 bg-white"
              >
                <div className="aspect-[5/4] animate-pulse bg-stone-100" />
                <div className="space-y-3 p-5">
                  <div className="h-3 w-1/3 animate-pulse rounded bg-stone-100" />
                  <div className="h-5 w-2/3 animate-pulse rounded bg-stone-100" />
                  <div className="h-10 animate-pulse rounded bg-stone-100" />
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Error */}
        {productsQuery.isError && (
          <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
            <h2 className="font-semibold text-stone-900">
              Unable to load products
            </h2>

            <p role="alert" className="mt-2 text-sm text-red-700">
              {getErrorMessage(productsQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void productsQuery.refetch()}
              className="mt-5 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Try again
            </button>
          </div>
        )}

        {/* Empty state */}
        {productsQuery.isSuccess && products.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-800">
              <Package size={25} />
            </div>

            <h2 className="mt-5 font-serif text-xl font-semibold text-stone-900">
              No products found
            </h2>

            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
              No products match your current search or filters. Try adjusting
              them to find what you're looking for.
            </p>

            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 text-sm font-semibold text-brand-800 hover:text-brand-900"
            >
              Clear all filters
            </button>
          </div>
        )}

        {/* Product collection */}
        {productsQuery.isSuccess && products.length > 0 && (
          <>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-stone-900">
                  Product collection
                </h2>
                <p className="mt-1 text-xs text-stone-500">
                  {pagination?.total ?? 0}{" "}
                  {(pagination?.total ?? 0) === 1 ? "product" : "products"} found
                </p>
              </div>

              <p className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-stone-500 ring-1 ring-stone-200">
                Page {pagination?.page} of {pagination?.totalPages}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
              <button
                type="button"
                disabled={!pagination?.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm font-medium tabular-nums text-stone-500">
                {pagination?.page} / {pagination?.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination?.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-xl border border-stone-200 bg-white px-5 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
