import { useState } from "react";
import { Link } from "react-router-dom";

import { useInventory } from "../hooks/use-inventory";

import type { Inventory } from "../types/inventory.types";
import { InventoryAdjustmentForm } from "../components/inventory-adjustment-form";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

function StockStatus({ availableStock }: { availableStock: number }) {
  const isOutOfStock = availableStock === 0;

  return (
    <span
      className={`rounded-full px-3 py-1 text-xs font-semibold ${
        isOutOfStock ? "bg-red-100 text-red-800" : "bg-green-100 text-green-800"
      }`}
    >
      {isOutOfStock ? "Out of stock" : "In stock"}
    </span>
  );
}

function InventoryRow({
  item,
  onAdjust,
}: {
  item: Inventory;
  onAdjust: (item: Inventory) => void;
}) {
  const { variant } = item;

  return (
    <tr className="border-b border-stone-100 last:border-0">
      <td className="px-5 py-4">
        <p className="font-medium text-stone-900">{variant.product.name}</p>
        <p className="mt-1 text-xs text-stone-500">/{variant.product.slug}</p>
      </td>

      <td className="px-5 py-4">
        <p className="font-medium text-stone-800">{variant.name}</p>
        <p className="mt-1 text-xs text-stone-500">
          {[variant.size, variant.color].filter(Boolean).join(" · ") ||
            "No size or color"}
        </p>
      </td>

      <td className="px-5 py-4 text-sm text-stone-600">{variant.sku}</td>

      <td className="px-5 py-4 text-right text-sm font-medium text-stone-900">
        {item.quantity.toLocaleString()}
      </td>

      <td className="px-5 py-4 text-right text-sm text-amber-800">
        {item.reserved.toLocaleString()}
      </td>

      <td className="px-5 py-4 text-right">
        <span className="font-semibold text-stone-900">
          {item.availableStock.toLocaleString()}
        </span>
      </td>

      <td className="px-5 py-4">
        <div className="flex flex-col items-start gap-2">
          <StockStatus availableStock={item.availableStock} />

          {!variant.isActive && (
            <span className="text-xs text-stone-500">Variant inactive</span>
          )}
        </div>
      </td>

      <td className="px-5 py-4">
        <button
          type="button"
          onClick={() => onAdjust(item)}
          className="whitespace-nowrap text-sm font-semibold text-amber-800 hover:text-amber-900"
        >
          Adjust stock
        </button>
      </td>
    </tr>
  );
}

export function AdminInventoryPage() {
  const [selectedInventory, setSelectedInventory] = useState<Inventory | null>(
    null,
  );
  const [page, setPage] = useState(1);

  const inventoryQuery = useInventory({
    page,
    limit: 12,
  });

  const inventory = inventoryQuery.data?.inventory ?? [];
  const pagination = inventoryQuery.data?.pagination;

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8">
          <Link
            to="/"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to home
          </Link>

          <div className="mt-5">
            <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
              Inventory management
            </h1>

            <p className="mt-2 text-sm text-stone-600">
              Monitor physical, reserved, and available stock across product
              variants.
            </p>
          </div>
        </header>

        {inventoryQuery.isPending && (
          <p className="py-8 text-center text-sm text-stone-500">
            Loading inventory...
          </p>
        )}

        {inventoryQuery.isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p role="alert" className="text-sm text-red-700">
              {getErrorMessage(inventoryQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void inventoryQuery.refetch()}
              className="mt-4 text-sm font-semibold text-stone-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {inventoryQuery.isSuccess && inventory.length === 0 && (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
            <h2 className="font-semibold text-stone-900">
              No inventory records found
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Inventory records will appear here when product variants have been
              created.
            </p>
          </div>
        )}

        {inventoryQuery.isSuccess && inventory.length > 0 && (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-stone-600">
                {pagination?.total ?? 0} inventory{" "}
                {(pagination?.total ?? 0) === 1 ? "record" : "records"}
              </p>

              <p className="text-sm text-stone-500">
                Page {pagination?.page} of {pagination?.totalPages}
              </p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
              {selectedInventory && (
                <div className="mb-6">
                  <InventoryAdjustmentForm
                    inventory={selectedInventory}
                    onCancel={() => setSelectedInventory(null)}
                    onSuccess={() => setSelectedInventory(null)}
                  />
                </div>
              )}
              <table className="w-full min-w-[1050px] text-left">
                <thead className="border-b border-stone-200 bg-stone-50">
                  <tr className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                    <th className="px-5 py-4">Product</th>
                    <th className="px-5 py-4">Variant</th>
                    <th className="px-5 py-4">SKU</th>
                    <th className="px-5 py-4 text-right">Physical</th>
                    <th className="px-5 py-4 text-right">Reserved</th>
                    <th className="px-5 py-4 text-right">Available</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Action</th>
                  </tr>
                </thead>

                {inventory.map((item) => (
                  <InventoryRow
                    key={item.id}
                    item={item}
                    onAdjust={setSelectedInventory}
                  />
                ))}
              </table>
            </div>

            <div className="mt-8 flex items-center justify-center gap-4">
              <button
                type="button"
                disabled={!pagination?.hasPreviousPage}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>

              <span className="text-sm text-stone-600">
                {pagination?.page} / {pagination?.totalPages}
              </span>

              <button
                type="button"
                disabled={!pagination?.hasNextPage}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
