
import { useState, type FormEvent } from 'react'

import { variantSchema } from '../schemas/variant.schemas'

import type {
  CreateVariantInput,
  ProductVariant,
} from '../types/product.types'

interface VariantFormProps {
  initialVariant?: ProductVariant
  onSubmit: (input: CreateVariantInput) => void
  onCancel: () => void
  isPending: boolean
  error: string | null
}

const inputClassName =
  'w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/10 disabled:cursor-not-allowed disabled:bg-stone-50'

const labelClassName =
  'mb-2 block text-sm font-semibold text-stone-700'

export function VariantForm({
  initialVariant,
  onSubmit,
  onCancel,
  isPending,
  error,
}: VariantFormProps) {
  const [values, setValues] = useState({
    sku: initialVariant?.sku ?? '',
    name: initialVariant?.name ?? '',
    size: initialVariant?.size ?? '',
    color: initialVariant?.color ?? '',
    price: String(initialVariant?.price ?? ''),
    compareAtPrice:
      initialVariant?.compareAtPrice != null
        ? String(initialVariant.compareAtPrice)
        : '',
    currency: initialVariant?.currency ?? 'NPR',
  })

  const [validationError, setValidationError] = useState<string | null>(null)

  function handleChange(field: keyof typeof values, value: string) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))
    setValidationError(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    const result = variantSchema.safeParse(values)

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ?? 'Please check the variant details.',
      )
      return
    }

    onSubmit({
      sku: result.data.sku,
      name: result.data.name,
      size: result.data.size?.trim() || null,
      color: result.data.color?.trim() || null,
      price: result.data.price,
      compareAtPrice: result.data.compareAtPrice,
      currency: result.data.currency,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="variant-sku" className={labelClassName}>
            SKU
          </label>
          <input
            id="variant-sku"
            className={inputClassName}
            value={values.sku}
            onChange={(event) => handleChange('sku', event.target.value)}
            maxLength={100}
            required
            placeholder="e.g. PSH-SHAWL-001"
          />
        </div>

        <div>
          <label htmlFor="variant-name" className={labelClassName}>
            Variant name
          </label>
          <input
            id="variant-name"
            className={inputClassName}
            value={values.name}
            onChange={(event) => handleChange('name', event.target.value)}
            maxLength={120}
            required
            placeholder="e.g. Classic - Large"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="variant-size" className={labelClassName}>
            Size (optional)
          </label>
          <input
            id="variant-size"
            className={inputClassName}
            value={values.size}
            onChange={(event) => handleChange('size', event.target.value)}
            maxLength={50}
            placeholder="e.g. Large"
          />
        </div>

        <div>
          <label htmlFor="variant-color" className={labelClassName}>
            Color (optional)
          </label>
          <input
            id="variant-color"
            className={inputClassName}
            value={values.color}
            onChange={(event) => handleChange('color', event.target.value)}
            maxLength={50}
            placeholder="e.g. Natural Beige"
          />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="variant-price" className={labelClassName}>
            Price
          </label>
          <input
            id="variant-price"
            type="number"
            min="0"
            step="1"
            className={inputClassName}
            value={values.price}
            onChange={(event) => handleChange('price', event.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="variant-compare-price" className={labelClassName}>
            Compare-at price
          </label>
          <input
            id="variant-compare-price"
            type="number"
            min="0"
            step="1"
            className={inputClassName}
            value={values.compareAtPrice}
            onChange={(event) =>
              handleChange('compareAtPrice', event.target.value)
            }
            placeholder="Optional"
          />
        </div>

        <div>
          <label htmlFor="variant-currency" className={labelClassName}>
            Currency
          </label>
          <input
            id="variant-currency"
            className={inputClassName}
            value={values.currency}
            onChange={(event) =>
              handleChange('currency', event.target.value.toUpperCase())
            }
            maxLength={3}
            minLength={3}
            required
          />
        </div>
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

      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={isPending}
          className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? 'Saving...'
            : initialVariant
              ? 'Save variant'
              : 'Create variant'}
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
