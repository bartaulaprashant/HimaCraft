import { useState } from "react";

import type {
  ProductImage,
  UpdateProductImageInput,
} from "../types/product.types";

interface ProductImageCardProps {
  image: ProductImage;
  onSave: (imageId: string, input: UpdateProductImageInput) => void;
  onSetPrimary: (imageId: string) => void;
  onDelete: (image: ProductImage) => void;
  isSaving: boolean;
  isSettingPrimary: boolean;
  isDeleting: boolean;
}

const inputClassName =
  "w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm text-stone-900 outline-none transition placeholder:text-stone-400 focus:border-brand-700 focus:ring-2 focus:ring-brand-700/10";

export function ProductImageCard({
  image,
  onSave,
  onSetPrimary,
  onDelete,
  isSaving,
  isSettingPrimary,
  isDeleting,
}: ProductImageCardProps) {
  const [altText, setAltText] = useState(image.altText ?? "");
  const [sortOrder, setSortOrder] = useState(String(image.sortOrder));
  const [sortOrderError, setSortOrderError] = useState<string | null>(null);

  function handleSave() {
    const parsedSortOrder = Number(sortOrder);

    if (
      sortOrder.trim() === "" ||
      !Number.isInteger(parsedSortOrder) ||
      parsedSortOrder < 0 ||
      parsedSortOrder > 10000
    ) {
      setSortOrderError("Sort order must be an integer between 0 and 10000.");
      return;
    }

    setSortOrderError(null);

    onSave(image.id, {
      altText: altText.trim() || null,
      sortOrder: parsedSortOrder,
    });
  }

  const hasChanges =
    altText !== (image.altText ?? "") || sortOrder !== String(image.sortOrder);

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition-shadow hover:shadow-md">
      <div className="relative aspect-4/3 bg-stone-50 p-3">
        <img
          src={image.url}
          alt={image.altText ?? "Product image"}
          className="h-full w-full object-contain"
        />

        {image.isPrimary && (
          <span className="absolute left-3 top-3 rounded-full bg-brand-100 px-3 py-1 text-xs font-semibold text-brand-900">
            Primary image
          </span>
        )}
      </div>

      <div className="space-y-5 p-5">
        <div>
          <label
            htmlFor={`image-alt-${image.id}`}
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Alt text
          </label>

          <input
            id={`image-alt-${image.id}`}
            value={altText}
            onChange={(event) => setAltText(event.target.value)}
            maxLength={255}
            className={inputClassName}
            placeholder="Describe this product image"
          />
        </div>

        <div>
          <label
            htmlFor={`image-order-${image.id}`}
            className="mb-1.5 block text-sm font-medium text-stone-700"
          >
            Sort order
          </label>

          <input
            id={`image-order-${image.id}`}
            type="number"
            min="0"
            max="10000"
            step="1"
            value={sortOrder}
            onChange={(event) => {
              setSortOrder(event.target.value);
              setSortOrderError(null);
            }}
            aria-invalid={Boolean(sortOrderError)}
            aria-describedby={
              sortOrderError ? `image-order-error-${image.id}` : undefined
            }
            className={inputClassName}
          />

          {sortOrderError && (
            <p
              id={`image-order-error-${image.id}`}
              role="alert"
              className="mt-1.5 text-xs text-red-700"
            >
              {sortOrderError}
            </p>
          )}
        </div>

       <div className="flex flex-wrap items-center gap-3 border-t border-stone-100 pt-4">
          <button
            type="button"
            onClick={handleSave}
            disabled={!hasChanges || isSaving}
            className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSaving ? "Saving..." : "Save details"}
          </button>

          {!image.isPrimary && (
            <button
              type="button"
              onClick={() => onSetPrimary(image.id)}
              disabled={isSettingPrimary}
              className="text-sm font-semibold text-amber-800 underline disabled:opacity-50"
            >
              {isSettingPrimary ? "Updating..." : "Set as primary"}
            </button>
          )}

          <button
            type="button"
            onClick={() => onDelete(image)}
            disabled={isDeleting}
            className="text-sm font-semibold text-red-700 underline disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </article>
  );
}
