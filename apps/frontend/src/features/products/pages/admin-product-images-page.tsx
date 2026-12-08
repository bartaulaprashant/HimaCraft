import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";

import { ProductImageCard } from "../components/product-image-card";

import {
  useDeleteProductImage,
  useProductImages,
  useSetPrimaryProductImage,
  useUpdateProductImage,
  useUploadProductImage,
} from "../hook/use-product-images";

import { useAdminProduct } from "../hook/use-products";

import type {
  ProductImage,
  UpdateProductImageInput,
} from "../types/product.types";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputClassName =
  "w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10";

const labelClassName = "mb-2 block text-sm font-medium text-stone-700";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AdminProductImagesPage() {
  const { productId } = useParams<{ productId: string }>();

  const [file, setFile] = useState<File | null>(null);
  const [altText, setAltText] = useState("");
  const [sortOrder, setSortOrder] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const previewUrlRef = useRef<string | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  useEffect(() => {
    return () => {
      if (previewUrlRef.current) {
        URL.revokeObjectURL(previewUrlRef.current);
      }
    };
  }, []);

  const productQuery = useAdminProduct(productId ?? "");
  const imagesQuery = useProductImages(productId ?? "");

  const uploadMutation = useUploadProductImage(productId ?? "");
  const updateMutation = useUpdateProductImage(productId ?? "");
  const setPrimaryMutation = useSetPrimaryProductImage(productId ?? "");
  const deleteMutation = useDeleteProductImage(productId ?? "");

  if (!productId) {
    return <p className="p-6 text-red-700">Invalid product ID.</p>;
  }

  if (productQuery.isPending) {
    return <p className="p-6 text-stone-500">Loading product...</p>;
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
    );
  }

  const product = productQuery.data;
  const images = imagesQuery.data ?? [];

  function handleFileChange(selectedFile: File | null) {
    setValidationError(null);
    uploadMutation.reset();

    if (previewUrlRef.current) {
      URL.revokeObjectURL(previewUrlRef.current);
      previewUrlRef.current = null;
    }

    setPreviewUrl(null);

    if (!selectedFile) {
      setFile(null);
      return;
    }

    if (!ACCEPTED_TYPES.includes(selectedFile.type)) {
      setFile(null);
      setValidationError("Only JPEG, PNG, and WebP images are supported.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE) {
      setFile(null);
      setValidationError("Image size must not exceed 5 MB.");
      return;
    }

    const url = URL.createObjectURL(selectedFile);
    previewUrlRef.current = url;

    setPreviewUrl(url);
    setFile(selectedFile);
  }

  function handleUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    if (!file) {
      setValidationError("Please select an image to upload.");
      return;
    }

    const parsedSortOrder =
      sortOrder.trim() === "" ? images.length : Number(sortOrder);

    if (
      parsedSortOrder !== undefined &&
      (!Number.isInteger(parsedSortOrder) ||
        parsedSortOrder < 0 ||
        parsedSortOrder > 10000)
    ) {
      setValidationError("Sort order must be an integer between 0 and 10000.");
      return;
    }

    uploadMutation.mutate(
      {
        file,
        ...(altText.trim() ? { altText: altText.trim() } : {}),
        sortOrder: parsedSortOrder,
        ...(isPrimary ? { isPrimary: true } : {}),
      },
      {
        onSuccess: () => {
          setFile(null);
          setAltText("");
          setSortOrder("");
          setIsPrimary(false);

          if (previewUrlRef.current) {
            URL.revokeObjectURL(previewUrlRef.current);
            previewUrlRef.current = null;
          }

          setPreviewUrl(null);
          setFileInputKey((current) => current + 1);
        },
      },
    );
  }

  function handleUpdate(imageId: string, input: UpdateProductImageInput) {
    updateMutation.mutate({ imageId, input });
  }

  function handleSetPrimary(imageId: string) {
    setPrimaryMutation.mutate(imageId);
  }

  function handleDelete(image: ProductImage) {
    const confirmed = window.confirm(
      `Delete this image${image.altText ? ` (${image.altText})` : ""}?`,
    );

    if (!confirmed) return;

    deleteMutation.mutate(image.id);
  }

  return (
    <div className="min-w-0 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-[1500px] space-y-8">
        <header>
          <Link
            to={`/admin/products/${productId}/edit`}
            className="inline-flex items-center text-sm font-medium text-stone-500 transition hover:text-brand-800"
          >
            ← Back to product
          </Link>

          <div className="mt-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              Catalog management
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Product images
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Manage images for {product.name}.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to={`/admin/products/${productId}/variants`}
              className="inline-flex items-center rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900"
            >
              Manage variants
            </Link>
            <Link
              to={`/admin/products/${productId}/edit`}
              className="inline-flex items-center rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900"
            >
              Edit product
            </Link>
          </div>
        </header>

        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <h2 className="text-lg font-semibold text-stone-900">Upload image</h2>
          <p className="mt-1 text-sm text-stone-500">
            JPEG, PNG, or WebP. Maximum file size: 5 MB.
          </p>

          <form onSubmit={handleUpload} className="mt-6 space-y-5">
            <div>
              <label htmlFor="product-image-file" className={labelClassName}>
                Image file
              </label>
              <input
                key={fileInputKey}
                id="product-image-file"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(event) =>
                  handleFileChange(event.target.files?.[0] ?? null)
                }
                className="block w-full text-sm text-stone-700 file:mr-4 file:rounded-lg file:border-0 file:bg-stone-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold file:text-stone-800 hover:file:bg-stone-200"
              />
            </div>

            {previewUrl && (
              <div className="max-w-sm rounded-lg border border-stone-200 bg-stone-50 p-3">
                <p className="mb-2 text-xs font-medium text-stone-500">
                  Upload preview
                </p>
                <img
                  src={previewUrl}
                  alt="Selected upload preview"
                  className="max-h-64 w-full rounded-md object-contain"
                />
                <p className="mt-2 truncate text-xs text-stone-500">
                  {file?.name}
                </p>
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="upload-alt-text" className={labelClassName}>
                  Alt text (optional)
                </label>
                <input
                  id="upload-alt-text"
                  value={altText}
                  onChange={(event) => setAltText(event.target.value)}
                  maxLength={255}
                  className={inputClassName}
                  placeholder="Describe the image"
                />
              </div>

              <div>
                <label htmlFor="upload-sort-order" className={labelClassName}>
                  Sort order (optional)
                </label>
                <input
                  id="upload-sort-order"
                  type="number"
                  min="0"
                  max="10000"
                  step="1"
                  value={sortOrder}
                  onChange={(event) => setSortOrder(event.target.value)}
                  className={inputClassName}
                  placeholder={`Default: ${images.length}`}
                />
              </div>
            </div>

            <label className="flex items-center gap-3 text-sm text-stone-700">
              <input
                type="checkbox"
                checked={isPrimary}
                onChange={(event) => setIsPrimary(event.target.checked)}
                className="h-4 w-4 rounded border-stone-300 accent-amber-800"
              />
              Set this image as the primary image
            </label>

            {validationError && (
              <p role="alert" className="text-sm text-red-700">
                {validationError}
              </p>
            )}

            {uploadMutation.isError && (
              <p role="alert" className="text-sm text-red-700">
                {getErrorMessage(uploadMutation.error)}
              </p>
            )}

            <button
              type="submit"
              disabled={!file || uploadMutation.isPending}
              className="rounded-xl bg-brand-900 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-800 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {uploadMutation.isPending ? "Uploading..." : "Upload image"}
            </button>
          </form>
        </section>

        <section className="space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-stone-900">
              Existing images
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              {images.length} image{images.length === 1 ? "" : "s"} total
            </p>
          </div>

          {imagesQuery.isPending && (
            <p className="text-sm text-stone-500">Loading images...</p>
          )}

          {imagesQuery.isError && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4">
              <p role="alert" className="text-sm text-red-700">
                {getErrorMessage(imagesQuery.error)}
              </p>
              <button
                type="button"
                onClick={() => void imagesQuery.refetch()}
                className="mt-2 text-sm font-semibold text-red-800 underline"
              >
                Try again
              </button>
            </div>
          )}

          {imagesQuery.isSuccess && images.length === 0 && (
            <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center">
              <h3 className="font-semibold text-stone-900">No images yet</h3>
              <p className="mt-2 text-sm text-stone-500">
                Upload the first image for this product.
              </p>
            </div>
          )}

          {imagesQuery.isSuccess && images.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <ProductImageCard
                  key={image.id}
                  image={image}
                  onSave={handleUpdate}
                  onSetPrimary={handleSetPrimary}
                  onDelete={handleDelete}
                  isSaving={updateMutation.isPending}
                  isSettingPrimary={setPrimaryMutation.isPending}
                  isDeleting={deleteMutation.isPending}
                />
              ))}
            </div>
          )}

          {updateMutation.isError && (
            <p role="alert" className="text-sm text-red-700">
              Failed to update image details:{" "}
              {getErrorMessage(updateMutation.error)}
            </p>
          )}

          {setPrimaryMutation.isError && (
            <p role="alert" className="text-sm text-red-700">
              Failed to set primary image:{" "}
              {getErrorMessage(setPrimaryMutation.error)}
            </p>
          )}

          {deleteMutation.isError && (
            <p role="alert" className="text-sm text-red-700">
              Failed to delete image: {getErrorMessage(deleteMutation.error)}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
