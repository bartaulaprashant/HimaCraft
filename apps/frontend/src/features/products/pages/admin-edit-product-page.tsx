import { Link, useNavigate, useParams } from "react-router-dom";

import { ProductForm } from "../components/product-form";
import { useAdminProduct, useUpdateProduct } from "../hook/use-products";

import type { CreateProductInput } from "../types/product.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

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

  if (!productId) {
    return <p className="p-6 text-red-700">Invalid product ID.</p>;
  }

  if (productQuery.isPending) {
    return <p className="p-6 text-stone-500">Loading product...</p>;
  }

  if (productQuery.isError) {
    return (
      <main className="mx-auto max-w-4xl p-6">
        <p role="alert" className="text-sm text-red-700">
          {getErrorMessage(productQuery.error)}
        </p>
        <Link
          to="/admin/products"
          className="mt-4 inline-block text-sm font-semibold text-stone-900 underline"
        >
          Back to products
        </Link>
      </main>
    );
  }

  const product = productQuery.data;

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <Link
            to="/admin/products"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to products
          </Link>

          <h1 className="mt-3 text-3xl font-semibold text-stone-900">
            Edit product
          </h1>

          <p className="mt-2 text-sm text-stone-600">
            Update the details for {product.name}.
          </p>

          <Link
            to={`/admin/products/${product.id}/variants`}
            className="mt-4 inline-flex rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
          >
            Manage variants →
          </Link>
          <Link
            to={`/admin/products/${product.id}/images`}
            className="mt-3 inline-flex rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-semibold text-stone-800 hover:bg-stone-100"
          >
            Manage images →
          </Link>
        </div>

        <section className="rounded-xl border border-stone-200 bg-white p-6">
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
    </main>
  );
}
