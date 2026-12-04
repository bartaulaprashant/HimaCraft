import { useState } from 'react'
import { Link } from 'react-router-dom'

import { CategoryForm } from '../components/category-form'
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from '../hooks/use-categories'

import type { CategoryFormInput } from '../schemas/category.schemas'
import type { Category } from '../types/category.types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

function getDescendantIds(
  categories: Category[],
  categoryId: string,
): Set<string> {
  const descendants = new Set<string>([categoryId])

  let foundNewDescendant = true

  while (foundNewDescendant) {
    foundNewDescendant = false

    for (const category of categories) {
      if (
        category.parentId &&
        descendants.has(category.parentId) &&
        !descendants.has(category.id)
      ) {
        descendants.add(category.id)
        foundNewDescendant = true
      }
    }
  }

  return descendants
}

interface CategoryCardProps {
  category: Category
  onEdit: () => void
  onDelete: () => void
  onToggleActive: () => void
  isDeleting: boolean
  isUpdating: boolean
}

function CategoryCard({
  category,
  onEdit,
  onDelete,
  onToggleActive,
  isDeleting,
  isUpdating,
}: CategoryCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-stone-900">
              {category.name}
            </h3>

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                category.isActive
                  ? 'bg-green-100 text-green-800'
                  : 'bg-stone-100 text-stone-600'
              }`}
            >
              {category.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <p className="mt-1 text-xs text-stone-500">
            /{category.slug}
          </p>
        </div>

        <span className="text-xs text-stone-500">
          Sort: {category.sortOrder}
        </span>
      </div>

      {category.description && (
        <p className="mt-3 text-sm text-stone-600">
          {category.description}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-500">
        <span>
          Parent: {category.parent?.name ?? 'None'}
        </span>

        <span>
          Products: {category._count?.products ?? 0}
        </span>

        <span>
          Subcategories: {category._count?.children ?? 0}
        </span>
      </div>

      <div className="mt-5 flex flex-wrap gap-4 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onEdit}
          className="text-sm font-semibold text-stone-800 hover:text-amber-800"
        >
          Edit
        </button>

        <button
          type="button"
          onClick={onToggleActive}
          disabled={isUpdating}
          className="text-sm font-semibold text-amber-800 hover:text-amber-900 disabled:opacity-50"
        >
          {isUpdating
            ? 'Updating...'
            : category.isActive
              ? 'Deactivate'
              : 'Activate'}
        </button>

        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-sm font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
        >
          {isDeleting ? 'Deleting...' : 'Delete'}
        </button>
      </div>
    </article>
  )
}

export function AdminCategoriesPage() {
  const categoriesQuery = useAdminCategories()

  const createMutation = useCreateCategory()
  const updateMutation = useUpdateCategory()
  const deleteMutation = useDeleteCategory()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null)

  const categories = categoriesQuery.data ?? []

  function closeForm() {
    setShowCreateForm(false)
    setEditingCategory(null)
    createMutation.reset()
    updateMutation.reset()
  }

  function openCreateForm() {
    createMutation.reset()
    updateMutation.reset()
    setEditingCategory(null)
    setShowCreateForm(true)
  }

  function openEditForm(category: Category) {
    createMutation.reset()
    updateMutation.reset()
    setShowCreateForm(false)
    setEditingCategory(category)
  }

  function handleCreate(input: CategoryFormInput) {
    createMutation.mutate(input, {
      onSuccess: closeForm,
    })
  }

  function handleUpdate(input: CategoryFormInput) {
    if (!editingCategory) return

    updateMutation.mutate(
      {
        categoryId: editingCategory.id,
        input,
      },
      {
        onSuccess: closeForm,
      },
    )
  }

  function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`,
    )

    if (!confirmed) return

    deleteMutation.mutate(category.id)
  }

  function handleToggleActive(category: Category) {
    updateMutation.reset()

    updateMutation.mutate({
      categoryId: category.id,
      input: {
        isActive: !category.isActive,
      },
    })
  }

  const formError = showCreateForm
    ? createMutation.isError
      ? getErrorMessage(createMutation.error)
      : null
    : updateMutation.isError && editingCategory
      ? getErrorMessage(updateMutation.error)
      : null

  const excludedParentIds = editingCategory
    ? getDescendantIds(categories, editingCategory.id)
    : new Set<string>()

  const parentOptions = categories.filter(
    (category) => !excludedParentIds.has(category.id),
  )

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            to="/"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to home
          </Link>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
                Category management
              </h1>

              <p className="mt-2 text-sm text-stone-600">
                Create and organize your product categories.
              </p>
            </div>

            {!showCreateForm && !editingCategory && (
              <button
                type="button"
                onClick={openCreateForm}
                className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Add category
              </button>
            )}
          </div>
        </div>

        {showCreateForm && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Create category
            </h2>

            <CategoryForm
              onSubmit={handleCreate}
              onCancel={closeForm}
              parentOptions={parentOptions}
              isPending={createMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {editingCategory && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Edit category
            </h2>

            <CategoryForm
              key={editingCategory.id}
              category={editingCategory}
              parentOptions={parentOptions}
              onSubmit={handleUpdate}
              onCancel={closeForm}
              isPending={updateMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {categoriesQuery.isPending && (
          <p className="text-sm text-stone-500">
            Loading categories...
          </p>
        )}

        {categoriesQuery.isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(categoriesQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void categoriesQuery.refetch()}
              className="mt-4 text-sm font-semibold text-stone-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {categoriesQuery.isSuccess && categories.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-stone-900">
              No categories yet
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Create your first category to organize your products.
            </p>

            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Create first category
            </button>
          </div>
        )}

        {categoriesQuery.isSuccess && categories.length > 0 && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-stone-600">
                {categories.length}{' '}
                {categories.length === 1 ? 'category' : 'categories'}
              </p>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {categories.map((category) => (
                <CategoryCard
                  key={category.id}
                  category={category}
                  onEdit={() => openEditForm(category)}
                  onDelete={() => handleDelete(category)}
                  onToggleActive={() =>
                    handleToggleActive(category)
                  }
                  isDeleting={
                    deleteMutation.isPending &&
                    deleteMutation.variables === category.id
                  }
                  isUpdating={
                    updateMutation.isPending &&
                    updateMutation.variables?.categoryId ===
                      category.id
                  }
                />
              ))}
            </div>
          </div>
        )}

        {updateMutation.isError &&
          !editingCategory &&
          !showCreateForm && (
            <p role="alert" className="mt-5 text-sm text-red-700">
              {getErrorMessage(updateMutation.error)}
            </p>
          )}

        {deleteMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(deleteMutation.error)}
          </p>
        )}
      </div>
    </main>
  )
}