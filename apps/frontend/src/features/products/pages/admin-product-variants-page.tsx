
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'

import { VariantForm } from '../components/variant-form'

import {
  useCreateProductVariant,
  useDeactivateProductVariant,
  useProductVariants,
  useUpdateProductVariant,
} from '../hook/use-product-variants'

import { useAdminProduct } from '../hook/use-products'

import type {
  CreateVariantInput,
  ProductVariant,
} from '../types/product.types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

export default function AdminProductVariantsPage() {
  const { productId } = useParams<{ productId: string }>()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingVariant, setEditingVariant] =
    useState<ProductVariant | null>(null)

  const productQuery = useAdminProduct(productId ?? '')
  const variantsQuery = useProductVariants(productId ?? '')

  const createMutation = useCreateProductVariant(productId ?? '')
  const updateMutation = useUpdateProductVariant(productId ?? '')
  const deactivateMutation = useDeactivateProductVariant(productId ?? '')

  if (!productId) {
    return <p className="p-6 text-red-700">Invalid product ID.</p>
  }

  if (productQuery.isPending) {
    return <p className="p-6 text-stone-500">Loading product...</p>
  }

  if (productQuery.isError) {
    return (
      <main className="mx-auto max-w-5xl p-6">
        <p role="alert" className="text-sm text-red-700">
          {getErrorMessage(productQuery.error)}
        </p>
        <Link
          to="/admin/products"
          className="mt-4 inline-block text-sm font-semibold underline"
        >
          Back to products
        </Link>
      </main>
    )
  }

  const product = productQuery.data
  const variants = variantsQuery.data ?? []

  function handleCreate(input: CreateVariantInput) {
    createMutation.mutate(input, {
      onSuccess: () => {
        setShowCreateForm(false)
      },
    })
  }

  function handleUpdate(input: CreateVariantInput) {
    if (!editingVariant) return

    updateMutation.mutate(
      {
        variantId: editingVariant.id,
        input,
      },
      {
        onSuccess: () => {
          setEditingVariant(null)
        },
      },
    )
  }

  function handleDeactivate(variant: ProductVariant) {
    const confirmed = window.confirm(
      `Deactivate variant "${variant.name}" (${variant.sku})?`,
    )

    if (!confirmed) return

    deactivateMutation.mutate(variant.id)
  }

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-5xl space-y-8">
        <header>
          <Link
            to={`/admin/products/${productId}/edit`}
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to product
          </Link>

          <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold text-stone-900">
                Product variants
              </h1>
              <p className="mt-2 text-sm text-stone-600">
                Manage variants for {product.name}.
              </p>
            </div>

            {!showCreateForm && !editingVariant && (
              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Add variant
              </button>
            )}
          </div>
        </header>

        {showCreateForm && (
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="mb-5 text-lg font-semibold text-stone-900">
              Create variant
            </h2>

            <VariantForm
              onSubmit={handleCreate}
              onCancel={() => setShowCreateForm(false)}
              isPending={createMutation.isPending}
              error={
                createMutation.isError
                  ? getErrorMessage(createMutation.error)
                  : null
              }
            />
          </section>
        )}

        {editingVariant && (
          <section className="rounded-xl border border-stone-200 bg-white p-6">
            <h2 className="mb-5 text-lg font-semibold text-stone-900">
              Edit variant
            </h2>

            <VariantForm
              key={editingVariant.id}
              initialVariant={editingVariant}
              onSubmit={handleUpdate}
              onCancel={() => setEditingVariant(null)}
              isPending={updateMutation.isPending}
              error={
                updateMutation.isError
                  ? getErrorMessage(updateMutation.error)
                  : null
              }
            />
          </section>
        )}

        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold text-stone-900">
              Existing variants
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              {variants.length} variant{variants.length === 1 ? '' : 's'} total
            </p>
          </div>

          {variantsQuery.isPending && (
            <p className="text-sm text-stone-500">Loading variants...</p>
          )}

          {variantsQuery.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p role="alert" className="text-sm text-red-700">
                {getErrorMessage(variantsQuery.error)}
              </p>
              <button
                type="button"
                onClick={() => void variantsQuery.refetch()}
                className="mt-2 text-sm font-semibold text-red-800 underline"
              >
                Try again
              </button>
            </div>
          )}

          {variantsQuery.isSuccess && variants.length === 0 && (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <h3 className="font-semibold text-stone-900">
                No variants yet
              </h3>
              <p className="mt-2 text-sm text-stone-500">
                Add the first variant for this product.
              </p>
            </div>
          )}

          {variantsQuery.isSuccess && variants.length > 0 && (
            <div className="space-y-4">
              {variants.map((variant) => (
                <article
                  key={variant.id}
                  className="rounded-xl border border-stone-200 bg-white p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-semibold text-stone-900">
                          {variant.name}
                        </h3>

                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            variant.isActive
                              ? 'bg-green-100 text-green-800'
                              : 'bg-stone-100 text-stone-600'
                          }`}
                        >
                          {variant.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </div>

                      <p className="mt-1 text-sm text-stone-500">
                        SKU: {variant.sku}
                      </p>

                      <p className="mt-2 text-sm text-stone-700">
                        {[
                          variant.size,
                          variant.color,
                        ].filter(Boolean).join(' · ') || 'No size or color specified'}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="font-semibold text-stone-900">
                        {variant.currency} {variant.price.toLocaleString()}
                      </p>

                      {variant.compareAtPrice != null && (
                        <p className="text-sm text-stone-400 line-through">
                          {variant.currency}{' '}
                          {variant.compareAtPrice.toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3 rounded-lg bg-stone-50 p-4 sm:grid-cols-3">
                    <div>
                      <p className="text-xs text-stone-500">Available stock</p>
                      <p className="mt-1 font-semibold text-stone-900">
                        {variant.inventory?.quantity ?? 0}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-stone-500">Reserved stock</p>
                      <p className="mt-1 font-semibold text-stone-900">
                        {variant.inventory?.reserved ?? 0}
                      </p>
                    </div>

                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-xs text-stone-500">Sellable stock</p>
                      <p className="mt-1 font-semibold text-stone-900">
                        {(variant.inventory?.quantity ?? 0) -
                          (variant.inventory?.reserved ?? 0)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowCreateForm(false)
                        setEditingVariant(variant)
                        updateMutation.reset()
                      }}
                      disabled={deactivateMutation.isPending}
                      className="text-sm font-semibold text-stone-800 underline disabled:opacity-50"
                    >
                      Edit
                    </button>

                    {variant.isActive && (
                      <button
                        type="button"
                        onClick={() => handleDeactivate(variant)}
                        disabled={deactivateMutation.isPending}
                        className="text-sm font-semibold text-red-700 underline disabled:opacity-50"
                      >
                        {deactivateMutation.isPending
                          ? 'Deactivating...'
                          : 'Deactivate'}
                      </button>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {deactivateMutation.isError && (
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(deactivateMutation.error)}
            </p>
          )}
        </section>
      </div>
    </main>
  )
}
