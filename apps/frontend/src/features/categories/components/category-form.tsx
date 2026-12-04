import { useState, type FormEvent } from 'react'
import {
  categorySchema,
  type CategoryFormInput,
} from '../schemas/category.schemas'
import type { Category } from '../types/category.types'

interface CategoryFormProps {
  category?: Category
  parentOptions: Category[]
  onSubmit: (input: CategoryFormInput) => void
  onCancel: () => void
  isPending: boolean
  error: string | null
}

interface FormValues {
  name: string
  slug: string
  description: string
  imageUrl: string
  parentId: string
  sortOrder: string
  isActive: boolean
}

function getInitialValues(category?: Category): FormValues {
  return {
    name: category?.name ?? '',
    slug: category?.slug ?? '',
    description: category?.description ?? '',
    imageUrl: category?.imageUrl ?? '',
    parentId: category?.parentId ?? '',
    sortOrder: String(category?.sortOrder ?? 0),
    isActive: category?.isActive ?? true,
  }
}

const inputClassName =
  'w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10'

const labelClassName =
  'mb-2 block text-sm font-medium text-stone-700'

export function CategoryForm({
  category,
  parentOptions,
  onSubmit,
  onCancel,
  isPending,
  error,
}: CategoryFormProps) {
  const [values, setValues] = useState<FormValues>(
    () => getInitialValues(category),
  )

  const [validationError, setValidationError] =
    useState<string | null>(null)

  function handleChange(
    field: keyof FormValues,
    value: string | boolean,
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))

    setValidationError(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    const result = categorySchema.safeParse({
      name: values.name,
      slug: values.slug.trim() || undefined,
      description: values.description.trim() || null,
      imageUrl: values.imageUrl.trim() || null,
      parentId: values.parentId || null,
      sortOrder: Number(values.sortOrder),
      isActive: values.isActive,
    })

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ??
          'Please check the category details.',
      )
      return
    }

    onSubmit(result.data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category-name" className={labelClassName}>
            Category name
          </label>

          <input
            id="category-name"
            className={inputClassName}
            value={values.name}
            onChange={(event) =>
              handleChange('name', event.target.value)
            }
            maxLength={120}
            required
            placeholder="e.g. Pashmina"
          />
        </div>

        <div>
          <label htmlFor="category-slug" className={labelClassName}>
            Slug (optional)
          </label>

          <input
            id="category-slug"
            className={inputClassName}
            value={values.slug}
            onChange={(event) =>
              handleChange('slug', event.target.value)
            }
            maxLength={120}
            placeholder="pashmina-products"
          />

          <p className="mt-1 text-xs text-stone-500">
            Leave empty to generate it from the category name.
          </p>
        </div>
      </div>

      <div>
        <label
          htmlFor="category-description"
          className={labelClassName}
        >
          Description (optional)
        </label>

        <textarea
          id="category-description"
          className={inputClassName}
          rows={4}
          value={values.description}
          onChange={(event) =>
            handleChange('description', event.target.value)
          }
          maxLength={1000}
          placeholder="Describe this category..."
        />
      </div>

      <div>
        <label htmlFor="category-image" className={labelClassName}>
          Image URL (optional)
        </label>

        <input
          id="category-image"
          type="url"
          className={inputClassName}
          value={values.imageUrl}
          onChange={(event) =>
            handleChange('imageUrl', event.target.value)
          }
          placeholder="https://example.com/category-image.jpg"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="category-parent"
            className={labelClassName}
          >
            Parent category
          </label>

          <select
            id="category-parent"
            className={inputClassName}
            value={values.parentId}
            onChange={(event) =>
              handleChange('parentId', event.target.value)
            }
          >
            <option value="">No parent (top-level category)</option>

            {parentOptions.map((parent) => (
              <option key={parent.id} value={parent.id}>
                {parent.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="category-sort-order"
            className={labelClassName}
          >
            Sort order
          </label>

          <input
            id="category-sort-order"
            type="number"
            min={0}
            step={1}
            className={inputClassName}
            value={values.sortOrder}
            onChange={(event) =>
              handleChange('sortOrder', event.target.value)
            }
            required
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-stone-700">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(event) =>
            handleChange('isActive', event.target.checked)
          }
          className="h-4 w-4 rounded border-stone-300 accent-stone-900"
        />
        Active category
      </label>

      <p className="text-xs text-stone-500">
        Inactive categories are hidden from public category browsing.
      </p>

      {validationError && (
        <p role="alert" className="text-sm text-red-700">
          {validationError}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? 'Saving...'
            : category
              ? 'Save changes'
              : 'Create category'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}