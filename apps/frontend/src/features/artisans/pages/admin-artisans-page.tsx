
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { ArtisanForm } from '../components/artisan-form'
import {
  useArtisans,
  useCreateArtisan,
  useDeactivateArtisan,
  useUpdateArtisan,
} from '../hooks/use-artisans'

import type { ArtisanFormInput } from '../schemas/artisan.schemas'
import type { Artisan } from '../types/artisan.types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'Something went wrong. Please try again.'
}

interface ArtisanCardProps {
  artisan: Artisan
  onEdit: () => void
  onDeactivate: () => void
  onToggleActive: () => void
  isDeactivating: boolean
  isUpdating: boolean
}

function ArtisanCard({
  artisan,
  onEdit,
  onDeactivate,
  onToggleActive,
  isDeactivating,
  isUpdating,
}: ArtisanCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start gap-4">
        {artisan.imageUrl ? (
          <img
            src={artisan.imageUrl}
            alt={artisan.name}
            className="h-20 w-20 rounded-lg object-cover"
          />
        ) : (
          <div className="flex h-20 w-20 items-center justify-center rounded-lg bg-stone-100 text-2xl text-stone-400">
            {artisan.name.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-semibold text-stone-900">
              {artisan.name}
            </h3>

            {artisan.isVerified && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800">
                Verified
              </span>
            )}

            <span
              className={`rounded-full px-3 py-1 text-xs font-semibold ${
                artisan.isActive
                  ? 'bg-green-100 text-green-800'
                  : 'bg-stone-100 text-stone-600'
              }`}
            >
              {artisan.isActive ? 'Active' : 'Inactive'}
            </span>
          </div>

          <p className="mt-1 text-xs text-stone-500">
            /{artisan.slug}
          </p>

          {artisan.location && (
            <p className="mt-2 text-sm text-stone-600">
              {artisan.location}
            </p>
          )}
        </div>
      </div>

      {artisan.bio && (
        <p className="mt-4 whitespace-pre-line text-sm text-stone-600">
          {artisan.bio}
        </p>
      )}

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-stone-500">
        <span>
          Products: {artisan._count?.products ?? 0}
        </span>
        <span>
          Created: {new Date(artisan.createdAt).toLocaleDateString()}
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
          disabled={isUpdating || isDeactivating}
          className="text-sm font-semibold text-amber-800 hover:text-amber-900 disabled:opacity-50"
        >
          {isUpdating
            ? 'Updating...'
            : artisan.isActive
              ? 'Deactivate'
              : 'Activate'}
        </button>

        {artisan.isActive && (
          <button
            type="button"
            onClick={onDeactivate}
            disabled={isDeactivating || isUpdating}
            className="text-sm font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
          >
            {isDeactivating ? 'Deactivating...' : 'Deactivate permanently'}
          </button>
        )}
      </div>
    </article>
  )
}

export function AdminArtisansPage() {
  const artisansQuery = useArtisans()

  const createMutation = useCreateArtisan()
  const updateMutation = useUpdateArtisan()
  const deactivateMutation = useDeactivateArtisan()

  const [showCreateForm, setShowCreateForm] = useState(false)
  const [editingArtisan, setEditingArtisan] =
    useState<Artisan | null>(null)

  const artisans = artisansQuery.data ?? []

  function closeForm() {
    setShowCreateForm(false)
    setEditingArtisan(null)
    createMutation.reset()
    updateMutation.reset()
  }

  function openCreateForm() {
    createMutation.reset()
    updateMutation.reset()
    setEditingArtisan(null)
    setShowCreateForm(true)
  }

  function openEditForm(artisan: Artisan) {
    createMutation.reset()
    updateMutation.reset()
    setShowCreateForm(false)
    setEditingArtisan(artisan)
  }

  function handleCreate(input: ArtisanFormInput) {
    createMutation.mutate(input, {
      onSuccess: closeForm,
    })
  }

  function handleUpdate(input: ArtisanFormInput) {
    if (!editingArtisan) return

    updateMutation.mutate(
      {
        artisanId: editingArtisan.id,
        input,
      },
      {
        onSuccess: closeForm,
      },
    )
  }

  function handleDeactivate(artisan: Artisan) {
    const confirmed = window.confirm(
      `Deactivate "${artisan.name}"? This will mark the artisan as inactive.`,
    )

    if (!confirmed) return

    deactivateMutation.mutate(artisan.id)
  }

  function handleToggleActive(artisan: Artisan) {
    updateMutation.reset()

    updateMutation.mutate({
      artisanId: artisan.id,
      input: {
        isActive: !artisan.isActive,
      },
    })
  }

  const formError = showCreateForm
    ? createMutation.isError
      ? getErrorMessage(createMutation.error)
      : null
    : updateMutation.isError && editingArtisan
      ? getErrorMessage(updateMutation.error)
      : null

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
                Artisan management
              </h1>

              <p className="mt-2 text-sm text-stone-600">
                Manage artisan profiles and verification status.
              </p>
            </div>

            {!showCreateForm && !editingArtisan && (
              <button
                type="button"
                onClick={openCreateForm}
                className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Add artisan
              </button>
            )}
          </div>
        </div>

        {showCreateForm && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Create artisan
            </h2>

            <ArtisanForm
              onSubmit={handleCreate}
              onCancel={closeForm}
              isPending={createMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {editingArtisan && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Edit artisan
            </h2>

            <ArtisanForm
              key={editingArtisan.id}
              artisan={editingArtisan}
              onSubmit={handleUpdate}
              onCancel={closeForm}
              isPending={updateMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {artisansQuery.isPending && (
          <p className="text-sm text-stone-500">
            Loading artisans...
          </p>
        )}

        {artisansQuery.isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(artisansQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void artisansQuery.refetch()}
              className="mt-4 text-sm font-semibold text-stone-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {artisansQuery.isSuccess && artisans.length === 0 && (
          <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-stone-900">
              No artisans yet
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Add your first artisan to showcase the people behind your products.
            </p>

            <button
              type="button"
              onClick={openCreateForm}
              className="mt-5 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
            >
              Create first artisan
            </button>
          </div>
        )}

        {artisansQuery.isSuccess && artisans.length > 0 && (
          <div className="space-y-4">
            <p className="text-sm text-stone-600">
              {artisans.length}{' '}
              {artisans.length === 1 ? 'artisan' : 'artisans'}
            </p>

            <div className="grid gap-4 md:grid-cols-2">
              {artisans.map((artisan) => (
                <ArtisanCard
                  key={artisan.id}
                  artisan={artisan}
                  onEdit={() => openEditForm(artisan)}
                  onDeactivate={() => handleDeactivate(artisan)}
                  onToggleActive={() => handleToggleActive(artisan)}
                  isDeactivating={
                    deactivateMutation.isPending &&
                    deactivateMutation.variables === artisan.id
                  }
                  isUpdating={
                    updateMutation.isPending &&
                    updateMutation.variables?.artisanId === artisan.id
                  }
                />
              ))}
            </div>
          </div>
        )}

        {updateMutation.isError &&
          !editingArtisan &&
          !showCreateForm && (
            <p role="alert" className="mt-5 text-sm text-red-700">
              {getErrorMessage(updateMutation.error)}
            </p>
          )}

        {deactivateMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(deactivateMutation.error)}
          </p>
        )}
      </div>
    </main>
  )
}
