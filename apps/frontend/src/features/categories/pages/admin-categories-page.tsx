import { useState } from "react";

import { CategoryForm } from "../components/category-form";
import {
  useAdminCategories,
  useCreateCategory,
  useDeleteCategory,
  useUpdateCategory,
} from "../hooks/use-categories";

import type { CategoryFormInput } from "../schemas/category.schemas";
import type { Category } from "../types/category.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function getDescendantIds(
  categories: Category[],
  categoryId: string,
): Set<string> {
  const descendants = new Set<string>([categoryId]);
  let foundNewDescendant = true;

  while (foundNewDescendant) {
    foundNewDescendant = false;

    for (const category of categories) {
      if (
        category.parentId &&
        descendants.has(category.parentId) &&
        !descendants.has(category.id)
      ) {
        descendants.add(category.id);
        foundNewDescendant = true;
      }
    }
  }

  return descendants;
}

interface CategoryCardProps {
  category: Category;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  isDeleting: boolean;
  isUpdating: boolean;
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
    <article className="flex h-full flex-col rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition hover:border-stone-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold tracking-tight text-stone-900">
            {category.name}
          </h3>

          <p className="mt-1 truncate text-xs text-stone-500">
            /{category.slug}
          </p>
        </div>

        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
            category.isActive
              ? "bg-emerald-50 text-emerald-700"
              : "bg-stone-100 text-stone-600"
          }`}
        >
          {category.isActive ? "Active" : "Inactive"}
        </span>
      </div>

      {category.description ? (
        <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-stone-600">
          {category.description}
        </p>
      ) : (
        <p className="mt-4 min-h-10 text-sm italic text-stone-400">
          No description provided
        </p>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-stone-50 p-3">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
            Products
          </p>
          <p className="mt-1 text-sm font-semibold text-stone-800">
            {category._count?.products ?? 0}
          </p>
        </div>

        <div>
          <p className="text-[11px] font-medium uppercase tracking-wide text-stone-400">
            Subcategories
          </p>
          <p className="mt-1 text-sm font-semibold text-stone-800">
            {category._count?.children ?? 0}
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500">
        <span>
          Parent:{" "}
          <span className="font-medium text-stone-700">
            {category.parent?.name ?? "None"}
          </span>
        </span>
        <span>Sort: {category.sortOrder}</span>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onEdit}
          className="text-sm font-semibold text-brand-800 transition hover:text-brand-900"
        >
          Edit
        </button>

        <button
          type="button"
          onClick={onToggleActive}
          disabled={isUpdating}
          className="text-sm font-semibold text-brand-800 transition hover:text-brand-900 disabled:opacity-50"
        >
          {isUpdating
            ? "Updating..."
            : category.isActive
              ? "Deactivate"
              : "Activate"}
        </button>

        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-sm font-semibold text-red-700 transition hover:text-red-800 disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}

export function AdminCategoriesPage() {
  const categoriesQuery = useAdminCategories();

  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  const categories = categoriesQuery.data ?? [];

  function closeForm() {
    setShowCreateForm(false);
    setEditingCategory(null);
    createMutation.reset();
    updateMutation.reset();
  }

  function openCreateForm() {
    createMutation.reset();
    updateMutation.reset();
    setEditingCategory(null);
    setShowCreateForm(true);
  }

  function openEditForm(category: Category) {
    createMutation.reset();
    updateMutation.reset();
    setShowCreateForm(false);
    setEditingCategory(category);
  }

  function handleCreate(input: CategoryFormInput) {
    createMutation.mutate(input, {
      onSuccess: closeForm,
    });
  }

  function handleUpdate(input: CategoryFormInput) {
    if (!editingCategory) return;

    updateMutation.mutate(
      {
        categoryId: editingCategory.id,
        input,
      },
      {
        onSuccess: closeForm,
      },
    );
  }

  function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `Delete "${category.name}"? This action cannot be undone.`,
    );

    if (!confirmed) return;

    deleteMutation.mutate(category.id);
  }

  function handleToggleActive(category: Category) {
    updateMutation.reset();

    updateMutation.mutate({
      categoryId: category.id,
      input: {
        isActive: !category.isActive,
      },
    });
  }

  const formError = showCreateForm
    ? createMutation.isError
      ? getErrorMessage(createMutation.error)
      : null
    : updateMutation.isError && editingCategory
      ? getErrorMessage(updateMutation.error)
      : null;

  const excludedParentIds = editingCategory
    ? getDescendantIds(categories, editingCategory.id)
    : new Set<string>();

  const parentOptions = categories.filter(
    (category) => !excludedParentIds.has(category.id),
  );

  return (
    <main className="mx-auto w-full max-w-[1500px] space-y-8 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <header className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-800">
            Store management
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
            Categories
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-stone-500">
            Organize your products into clear categories and manage their
            hierarchy.
          </p>
        </div>

        {!showCreateForm && !editingCategory && (
          <button
            type="button"
            onClick={openCreateForm}
            className="inline-flex items-center justify-center rounded-xl bg-brand-900 px-5 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-brand-800"
          >
            <span className="mr-2 text-lg leading-none">+</span>
            Add category
          </button>
        )}
      </header>

      {(showCreateForm || editingCategory) && (
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-brand-800">
                {editingCategory ? "Update category" : "New category"}
              </p>
              <h2 className="mt-1 text-lg font-semibold text-stone-900">
                {editingCategory
                  ? "Edit category details"
                  : "Create a category"}
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                {editingCategory
                  ? "Update the category information and organization."
                  : "Add a new category to organize your product catalog."}
              </p>
            </div>
          </div>

          <CategoryForm
            key={editingCategory?.id ?? "new-category"}
            category={editingCategory ?? undefined}
            onSubmit={editingCategory ? handleUpdate : handleCreate}
            onCancel={closeForm}
            parentOptions={parentOptions}
            isPending={
              editingCategory
                ? updateMutation.isPending
                : createMutation.isPending
            }
            error={formError}
          />
        </section>
      )}

      {categoriesQuery.isPending && (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="h-56 animate-pulse rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm"
            >
              <div className="h-4 w-1/2 rounded bg-stone-100" />
              <div className="mt-3 h-3 w-1/3 rounded bg-stone-100" />
              <div className="mt-8 h-12 rounded-lg bg-stone-100" />
              <div className="mt-4 h-10 rounded-lg bg-stone-100" />
            </div>
          ))}
        </div>
      )}

      {categoriesQuery.isError && (
        <div className="rounded-2xl border border-red-200 bg-white p-6">
          <p role="alert" className="text-sm text-red-700">
            {getErrorMessage(categoriesQuery.error)}
          </p>
          <button
            type="button"
            onClick={() => void categoriesQuery.refetch()}
            className="mt-4 text-sm font-semibold text-stone-900 underline underline-offset-4"
          >
            Try again
          </button>
        </div>
      )}

      {categoriesQuery.isSuccess && categories.length === 0 && (
        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-xl text-stone-500">
            ◈
          </div>
          <h2 className="mt-4 font-semibold text-stone-900">
            No categories yet
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500">
            Create your first category to start organizing your product catalog.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-5 rounded-xl bg-brand-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800"
          >
            Create first category
          </button>
        </div>
      )}

      {categoriesQuery.isSuccess && categories.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-stone-900">
                All categories
              </h2>
              <p className="mt-1 text-sm text-stone-500">
                Manage category details, visibility, and hierarchy.
              </p>
            </div>
            <span className="rounded-full bg-stone-100 px-3 py-1.5 text-xs font-semibold text-stone-600">
              {categories.length}{" "}
              {categories.length === 1 ? "category" : "categories"}
            </span>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {categories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                onEdit={() => openEditForm(category)}
                onDelete={() => handleDelete(category)}
                onToggleActive={() => handleToggleActive(category)}
                isDeleting={
                  deleteMutation.isPending &&
                  deleteMutation.variables === category.id
                }
                isUpdating={
                  updateMutation.isPending &&
                  updateMutation.variables?.categoryId === category.id
                }
              />
            ))}
          </div>
        </section>
      )}

      {updateMutation.isError && !editingCategory && !showCreateForm && (
        <p role="alert" className="text-sm text-red-700">
          {getErrorMessage(updateMutation.error)}
        </p>
      )}

      {deleteMutation.isError && (
        <p role="alert" className="text-sm text-red-700">
          {getErrorMessage(deleteMutation.error)}
        </p>
      )}
    </main>
  );
}
