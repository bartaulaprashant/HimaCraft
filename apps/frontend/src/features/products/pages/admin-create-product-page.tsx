
import { Link, useNavigate } from "react-router-dom";

import { ProductForm } from "../components/product-form";
import { useCreateProduct } from "../hook/use-products";
import type { CreateProductInput } from "../types/product.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AdminCreateProductPage() {
  const navigate = useNavigate();
  const createProductMutation = useCreateProduct();

  function handleSubmit(input: CreateProductInput) {
    createProductMutation.mutate(input, {
      onSuccess: () => {
        navigate("/admin/products");
      },
    });
  }

  return (
    <div className="min-w-0 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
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
              Create product
            </h1>
            <p className="mt-2 max-w-lg text-sm leading-6 text-stone-500">
              Add a new product to the HimaCraft catalog.
            </p>
          </div>
        </header>

        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm sm:p-7 lg:p-8">
          <div className="mb-6 border-b border-stone-100 pb-5">
            <h2 className="text-base font-semibold text-stone-900">
              Product details
            </h2>
            <p className="mt-1 text-sm text-stone-500">
              Enter the information that will appear in your catalog.
            </p>
          </div>

          <ProductForm
            onSubmit={handleSubmit}
            onCancel={() => navigate("/admin/products")}
            isPending={createProductMutation.isPending}
            error={
              createProductMutation.isError
                ? getErrorMessage(createProductMutation.error)
                : null
            }
          />
        </section>
      </div>
    </div>
  );
}
