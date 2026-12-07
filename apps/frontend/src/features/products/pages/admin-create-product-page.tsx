
import { Link, useNavigate } from 'react-router-dom'
import { ProductForm } from '../components/product-form'
import { useCreateProduct } from '../hook/use-products'
import type { CreateProductInput } from '../types/product.types'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export default function AdminCreateProductPage() {
  const navigate = useNavigate()
  const createProductMutation = useCreateProduct()

  function handleSubmit(input: CreateProductInput) {
    createProductMutation.mutate(input, {
      onSuccess: () => {
        navigate('/admin/products')
      },
    })
  }

  return (
    <div className="space-y-6">
      <div>
        <Link
          to="/admin/products"
          className="text-sm font-medium text-gray-500 hover:text-gray-900"
        >
          ← Back to products
        </Link>

        <h1 className="mt-3 text-2xl font-semibold text-gray-900">
          Create product
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Add a new product to the HimaCraft catalog.
        </p>
      </div>

      <div className="rounded-xl border border-gray-200 bg-white p-6">
        <ProductForm
          onSubmit={handleSubmit}
          onCancel={() => navigate('/admin/products')}
          isPending={createProductMutation.isPending}
          error={
            createProductMutation.isError
              ? getErrorMessage(createProductMutation.error)
              : null
          }
        />
      </div>
    </div>
  )
}
