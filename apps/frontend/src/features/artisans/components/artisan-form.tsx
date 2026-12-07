import { useState, type FormEvent } from 'react'

import {
  artisanSchema,
  type ArtisanFormInput,
} from '../schemas/artisan.schemas'

import type { Artisan } from '../types/artisan.types'

interface ArtisanFormProps {
  artisan?: Artisan
  onSubmit: (input: ArtisanFormInput) => void
  onCancel: () => void
  isPending: boolean
  error: string | null
}

interface FormValues {
  name: string
  slug: string
  bio: string
  location: string
  imageUrl: string
  isVerified: boolean
  isActive: boolean
}

function getInitialValues(artisan?: Artisan): FormValues {
  return {
    name: artisan?.name ?? '',
    slug: artisan?.slug ?? '',
    bio: artisan?.bio ?? '',
    location: artisan?.location ?? '',
    imageUrl: artisan?.imageUrl ?? '',
    isVerified: artisan?.isVerified ?? false,
    isActive: artisan?.isActive ?? true,
  }
}

const inputClassName =
  'w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10'

const labelClassName =
  'mb-2 block text-sm font-medium text-stone-700'

export function ArtisanForm({
  artisan,
  onSubmit,
  onCancel,
  isPending,
  error,
}: ArtisanFormProps) {
  const [values, setValues] = useState<FormValues>(
    () => getInitialValues(artisan),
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

    const result = artisanSchema.safeParse({
      name: values.name,
      slug: values.slug.trim() || undefined,
      bio: values.bio.trim() || null,
      location: values.location.trim() || null,
      imageUrl: values.imageUrl.trim() || null,
      isVerified: values.isVerified,
      isActive: values.isActive,
    })

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ??
          'Please check the artisan details.',
      )
      return
    }

    onSubmit(result.data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="artisan-name" className={labelClassName}>
            Artisan name
          </label>

          <input
            id="artisan-name"
            className={inputClassName}
            value={values.name}
            onChange={(event) =>
              handleChange('name', event.target.value)
            }
            maxLength={120}
            required
            placeholder="e.g. Himalayan Weavers"
          />
        </div>

        <div>
          <label htmlFor="artisan-slug" className={labelClassName}>
            Slug (optional)
          </label>

          <input
            id="artisan-slug"
            className={inputClassName}
            value={values.slug}
            onChange={(event) =>
              handleChange('slug', event.target.value)
            }
            maxLength={120}
            placeholder="himalayan-weavers"
          />

          <p className="mt-1 text-xs text-stone-500">
            Leave empty to generate it from the artisan name.
          </p>
        </div>
      </div>

      <div>
        <label htmlFor="artisan-bio" className={labelClassName}>
          Biography (optional)
        </label>

        <textarea
          id="artisan-bio"
          className={inputClassName}
          rows={5}
          value={values.bio}
          onChange={(event) =>
            handleChange('bio', event.target.value)
          }
          maxLength={3000}
          placeholder="Tell customers about this artisan..."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="artisan-location" className={labelClassName}>
            Location (optional)
          </label>

          <input
            id="artisan-location"
            className={inputClassName}
            value={values.location}
            onChange={(event) =>
              handleChange('location', event.target.value)
            }
            maxLength={120}
            placeholder="e.g. Kathmandu, Nepal"
          />
        </div>

        <div>
          <label htmlFor="artisan-image" className={labelClassName}>
            Image URL (optional)
          </label>

          <input
            id="artisan-image"
            type="url"
            className={inputClassName}
            value={values.imageUrl}
            onChange={(event) =>
              handleChange('imageUrl', event.target.value)
            }
            placeholder="https://example.com/artisan.jpg"
          />
        </div>
      </div>

      <div className="space-y-4">
        <label className="flex items-center gap-3 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={values.isVerified}
            onChange={(event) =>
              handleChange('isVerified', event.target.checked)
            }
            className="h-4 w-4 rounded border-stone-300 accent-stone-900"
          />
          Verified artisan
        </label>

        <label className="flex items-center gap-3 text-sm text-stone-700">
          <input
            type="checkbox"
            checked={values.isActive}
            onChange={(event) =>
              handleChange('isActive', event.target.checked)
            }
            className="h-4 w-4 rounded border-stone-300 accent-stone-900"
          />
          Active artisan
        </label>
      </div>

      <p className="text-xs text-stone-500">
        Inactive artisans can no longer be presented as active artisans
        in the public catalogue.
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
            : artisan
              ? 'Save changes'
              : 'Create artisan'}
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