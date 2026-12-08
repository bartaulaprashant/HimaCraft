import { useState, type FormEvent } from "react";

import { useAdminCategories } from "../../categories/hooks/use-categories";
import { useAdminArtisans } from "../hook/use-artisans";

import { productSchema } from "../schemas/product.schemas";

import type { CreateProductInput, ProductStatus } from "../types/product.types";

interface ProductFormProps {
  onSubmit: (input: CreateProductInput) => void;
  onCancel: () => void;
  isPending: boolean;
  error: string | null;
  defaultFormValues?: Partial<FormValues>;
  isEditing?: boolean;
}

interface FormValues {
  categoryId: string;
  artisanId: string;
  name: string;
  slug: string;
  description: string;
  material: string;
  origin: string;
  careInstructions: string;
  status: ProductStatus;
  isFeatured: boolean;
}

const initialValues: FormValues = {
  categoryId: "",
  artisanId: "",
  name: "",
  slug: "",
  description: "",
  material: "",
  origin: "Nepal",
  careInstructions: "",
  status: "DRAFT",
  isFeatured: false,
};

const inputClassName =
  "w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/10 disabled:cursor-not-allowed disabled:bg-stone-50";

const labelClassName =
  "mb-2 block text-sm font-semibold text-stone-700";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function ProductForm({
  onSubmit,
  onCancel,
  isPending,
  error,
  defaultFormValues: defaultFormValues = {},
  isEditing = false,
}: ProductFormProps) {
  const [values, setValues] = useState<FormValues>(() => ({
  ...initialValues,
  ...defaultFormValues,
}));
  const [validationError, setValidationError] = useState<string | null>(null);

  const categoriesQuery = useAdminCategories();
  const artisansQuery = useAdminArtisans();

  const categories = categoriesQuery.data ?? [];
  const artisans = artisansQuery.data ?? [];

  function handleChange(field: keyof FormValues, value: string | boolean) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }));

    setValidationError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const result = productSchema.safeParse({
      ...values,
      slug: values.slug.trim() || undefined,
      artisanId: values.artisanId || "",
      material: values.material.trim() || undefined,
      careInstructions: values.careInstructions.trim() || undefined,
    });

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ?? "Please check the product details.",
      );
      return;
    }

    const input: CreateProductInput = {
      categoryId: result.data.categoryId,
      artisanId: result.data.artisanId || null,
      name: result.data.name,
      slug: result.data.slug || undefined,
      description: result.data.description,
      material: result.data.material || null,
      origin: result.data.origin,
      careInstructions: result.data.careInstructions || null,
      status: result.data.status,
      isFeatured: result.data.isFeatured,
    };

    onSubmit(input);
  }

  const isCategoryUnavailable =
    categoriesQuery.isPending ||
    categoriesQuery.isError ||
    categories.length === 0;

  return (
    <form onSubmit={handleSubmit} className="space-y-7">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="product-name" className={labelClassName}>
            Product name
          </label>

          <input
            id="product-name"
            className={inputClassName}
            value={values.name}
            onChange={(event) => handleChange("name", event.target.value)}
            maxLength={120}
            required
            placeholder="e.g. Handwoven Pashmina Shawl"
          />
        </div>

        <div>
          <label htmlFor="product-slug" className={labelClassName}>
            Slug (optional)
          </label>

          <input
            id="product-slug"
            className={inputClassName}
            value={values.slug}
            onChange={(event) => handleChange("slug", event.target.value)}
            maxLength={120}
            placeholder="handwoven-pashmina-shawl"
          />

          <p className="mt-1 text-xs text-stone-500">
            Leave empty to generate it from the product name.
          </p>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="product-category" className={labelClassName}>
            Category
          </label>

          <select
            id="product-category"
            className={inputClassName}
            value={values.categoryId}
            onChange={(event) => handleChange("categoryId", event.target.value)}
            disabled={isCategoryUnavailable}
            required
          >
            <option value="">
              {categoriesQuery.isPending
                ? "Loading categories..."
                : categories.length === 0
                  ? "No categories available"
                  : "Select a category"}
            </option>

            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          {categoriesQuery.isError && (
            <p role="alert" className="mt-1 text-xs text-red-700">
              {getErrorMessage(categoriesQuery.error)}
            </p>
          )}

          {categoriesQuery.isSuccess && categories.length === 0 && (
            <p className="mt-1 text-xs text-amber-800">
              Create a category before adding products.
            </p>
          )}
        </div>

        <div>
          <label htmlFor="product-artisan" className={labelClassName}>
            Artisan (optional)
          </label>

          <select
            id="product-artisan"
            className={inputClassName}
            value={values.artisanId}
            onChange={(event) => handleChange("artisanId", event.target.value)}
            disabled={artisansQuery.isPending || artisansQuery.isError}
          >
            <option value="">No artisan assigned</option>

            {artisans.map((artisan) => (
              <option key={artisan.id} value={artisan.id}>
                {artisan.name}
              </option>
            ))}
          </select>

          {artisansQuery.isError && (
            <p className="mt-1 text-xs text-amber-800">
              Artisan list could not be loaded. You can continue without
              assigning one.
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="product-description" className={labelClassName}>
          Description
        </label>

        <textarea
          id="product-description"
          className={inputClassName}
          rows={5}
          value={values.description}
          onChange={(event) => handleChange("description", event.target.value)}
          maxLength={5000}
          required
          placeholder="Describe the product..."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="product-material" className={labelClassName}>
            Material (optional)
          </label>

          <input
            id="product-material"
            className={inputClassName}
            value={values.material}
            onChange={(event) => handleChange("material", event.target.value)}
            maxLength={120}
            placeholder="e.g. Cashmere wool"
          />
        </div>

        <div>
          <label htmlFor="product-origin" className={labelClassName}>
            Origin
          </label>

          <input
            id="product-origin"
            className={inputClassName}
            value={values.origin}
            onChange={(event) => handleChange("origin", event.target.value)}
            maxLength={100}
            required
            placeholder="Nepal"
          />
        </div>
      </div>

      <div>
        <label htmlFor="product-care" className={labelClassName}>
          Care instructions (optional)
        </label>

        <textarea
          id="product-care"
          className={inputClassName}
          rows={3}
          value={values.careInstructions}
          onChange={(event) =>
            handleChange("careInstructions", event.target.value)
          }
          maxLength={2000}
          placeholder="How should customers care for this product?"
        />
      </div>

      <div>
        <label htmlFor="product-status" className={labelClassName}>
          Initial status
        </label>

        <select
          id="product-status"
          className={inputClassName}
          value={values.status}
          onChange={(event) => handleChange("status", event.target.value)}
        >
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>

        <p className="mt-1 text-xs text-stone-500">
          Draft is recommended until product variants and images are added.
        </p>
      </div>

      <label className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-3 text-sm font-medium text-stone-700">
        <input
          type="checkbox"
          checked={values.isFeatured}
          onChange={(event) => handleChange("isFeatured", event.target.checked)}
          className="h-4 w-4 rounded border-stone-300 accent-brand-900"
        />
        Featured product
      </label>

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
          disabled={isPending || isCategoryUnavailable}
          className="rounded-xl bg-brand-900 px-6 py-3 text-sm font-semibold !text-white shadow-sm transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending
            ? isEditing
              ? "Saving..."
              : "Creating..."
            : isEditing
              ? "Save changes"
              : "Create product"}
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
  );
}
