
import { Link, useNavigate, useParams } from "react-router-dom";

import { ProductForm } from "../components/product-form";
import { useAdminProduct, useUpdateProduct } from "../hook/use-products";
import type { CreateProductInput } from "../types/product.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

const secondaryLinkClass =
  "inline-flex items-center rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-900";

export default function AdminEditProductPage() {
  const { productId } = useParams<{ productId: string }>();
  const navigate = useNavigate();

  const productQuery = useAdminProduct(productId ?? "");
  const updateMutation = useUpdateProduct(productId ?? "");

  function handleSubmit(input: CreateProductInput) {
    updateMutation.mutate(input, {
      onSuccess: () => {
        navigate("/admin/products");
      },
    });
  }

  const pageClass =
    "min-w-0 px-4 py-8 sm:px-7 sm:py-10 lg:px-10";

  if (!productId) {
    return (
      <div className={pageClass}>
        <p role="alert" className="text-sm text-red-700">
          Invalid product ID.
        </p>
      </div>
    );
  }

  if (productQuery.isPending) {
    return (
      <div className={pageClass}>
        <p className="text-sm text-stone-500">Loading product...</p>
      </div>
    );
  }

  if (productQuery.isError) {
    return (
      <div className={pageClass}>
        <div className="mx-auto max-w-[1500px] rounded-2xl border border-red-200 bg-white p-6">
          <p role="alert" className="text-sm text-red-700">
            {getErrorMessage(productQuery.error)}
          </p>
          <Link
            to="/admin/products"
            className="mt-4 inline-flex text-sm font-semibold text-brand-800 hover:text-brand-900"
          >
            Back to products
          </Link>
        </div>
      </div>
    );
  }

  const product = productQuery.data;

  return (
    <div className={pageClass}>
      <div className="mx-auto max-w-[1500px] space-y-8">
        <header>
          <Link
            to="/admin/products"
            className="inline-flex items-center text-sm font-medium text-stone-500 transition hover:text-brand-800"
          >
            ← Back to products
          </Link>

          <div className="mt-5">
            <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-700">
              Catalog management
            </p>
            <h1 className="text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
              Edit product
            </h1>
            <p className="mt-2 text-sm leading-6 text-stone-500">
              Update the details for {product.name}.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              to={`/admin/products/${product.id}/variants`}
              className={secondaryLinkClass}
            >
              Manage variants →
            </Link>
            <Link
              to={`/admin/products/${product.id}/images`}
              className={secondaryLinkClass}
            >
              Manage images →
            </Link>
          </div>
        </header>

        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="mb-6 border-b border-stone-100 pb-5">
            <h2 className="text-base font-semibold text-stone-900">
              Product details
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Update the information associated with this catalog item.
            </p>
          </div>

          <ProductForm
            defaultFormValues={{
              categoryId: product.categoryId,
              artisanId: product.artisanId ?? "",
              name: product.name,
              slug: product.slug,
              description: product.description,
              material: product.material ?? "",
              origin: product.origin,
              careInstructions: product.careInstructions ?? "",
              status: product.status,
              isFeatured: product.isFeatured,
            }}
            isEditing
            onSubmit={handleSubmit}
            onCancel={() => navigate("/admin/products")}
            isPending={updateMutation.isPending}
            error={
              updateMutation.isError
                ? getErrorMessage(updateMutation.error)
                : null
            }
          />
        </section>
      </div>
    </div>
  );
}
