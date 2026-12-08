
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
  'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/10 disabled:cursor-not-allowed disabled:bg-stone-50'

const labelClassName =
  'mb-2 block text-sm font-semibold text-stone-700'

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
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category-name" className={labelClassName}>
            Category name
          </label>
          <input
            id="category-name"
            className={inputClassName}
            value={values.name}
            onChange={(event) => handleChange('name', event.target.value)}
            maxLength={120}
            required
            placeholder="e.g. Pashmina"
          />
        </div>

        <div>
          <label htmlFor="category-slug" className={labelClassName}>
            Slug <span className="font-normal text-stone-400">(optional)</span>
          </label>
          <input
            id="category-slug"
            className={inputClassName}
            value={values.slug}
            onChange={(event) => handleChange('slug', event.target.value)}
            maxLength={120}
            placeholder="pashmina-products"
          />
          <p className="mt-2 text-xs text-stone-400">
            Leave empty to generate it from the category name.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="category-description" className={labelClassName}>
          Description <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <textarea
          id="category-description"
          className={`${inputClassName} resize-y`}
          rows={3}
          value={values.description}
          onChange={(event) => handleChange('description', event.target.value)}
          maxLength={1000}
          placeholder="Describe this category..."
        />
      </div>

      <div>
        <label htmlFor="category-image" className={labelClassName}>
          Image URL <span className="font-normal text-stone-400">(optional)</span>
        </label>
        <input
          id="category-image"
          type="url"
          className={inputClassName}
          value={values.imageUrl}
          onChange={(event) => handleChange('imageUrl', event.target.value)}
          placeholder="https://example.com/category-image.jpg"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="category-parent" className={labelClassName}>
            Parent category
          </label>
          <select
            id="category-parent"
            className={inputClassName}
            value={values.parentId}
            onChange={(event) => handleChange('parentId', event.target.value)}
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
          <label htmlFor="category-sort-order" className={labelClassName}>
            Sort order
          </label>
          <input
            id="category-sort-order"
            type="number"
            min={0}
            step={1}
            className={inputClassName}
            value={values.sortOrder}
            onChange={(event) => handleChange('sortOrder', event.target.value)}
            required
          />
        </div>
      </div>

     <div className="rounded-xl border border-stone-200 bg-stone-50/70 p-4">
        <label className="flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) => handleChange('isActive', event.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-stone-300 accent-brand-900"
          />
          <span>
            <span className="block text-sm font-medium text-stone-800">
              Active category
            </span>
            <span className="mt-1 block text-xs leading-5 text-stone-500">
              Inactive categories are hidden from public category browsing.
            </span>
          </span>
        </label>
      </div>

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

      <div className="flex flex-wrap gap-3 border-t border-stone-100 pt-5">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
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
          className="rounded-xl border border-stone-200 bg-white px-6 py-3 text-sm font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
