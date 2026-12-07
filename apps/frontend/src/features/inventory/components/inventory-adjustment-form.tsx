
import { useState, type FormEvent } from "react";

import { useAdjustInventory } from "../hooks/use-inventory";

import type {
  Inventory,
  InventoryAdjustmentType,
} from "../types/inventory.types";

interface Props {
  inventory: Inventory;
  onCancel: () => void;
  onSuccess: () => void;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function InventoryAdjustmentForm({
  inventory,
  onCancel,
  onSuccess,
}: Props) {
  const [type, setType] =
    useState<InventoryAdjustmentType>("RESTOCK");
  const [quantity, setQuantity] = useState("");
  const [note, setNote] = useState("");
  const [validationError, setValidationError] = useState("");

  const adjustmentMutation = useAdjustInventory(inventory.variantId);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");

    const parsedQuantity = Number(quantity);

    if (
      quantity.trim() === "" ||
      !Number.isSafeInteger(parsedQuantity) ||
      parsedQuantity === 0 ||
      Math.abs(parsedQuantity) > 2_147_483_647
    ) {
      setValidationError("Enter a valid non-zero whole number.");
      return;
    }

    if (
      (type === "RESTOCK" || type === "RETURN") &&
      parsedQuantity < 1
    ) {
      setValidationError(
        `${type} quantity must be a positive number.`,
      );
      return;
    }

    adjustmentMutation.mutate(
      {
        type,
        quantity: parsedQuantity,
        ...(note.trim() ? { note: note.trim() } : {}),
      },
      {
        onSuccess,
      },
    );
  }

  return (
    <section className="rounded-xl border border-stone-200 bg-white p-6">
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-stone-900">
          Adjust stock
        </h2>

        <p className="mt-1 text-sm text-stone-600">
          {inventory.variant.product.name} — {inventory.variant.name}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-3 rounded-lg bg-stone-50 p-3">
          <div>
            <p className="text-xs text-stone-500">Physical</p>
            <p className="font-semibold text-stone-900">
              {inventory.quantity}
            </p>
          </div>

          <div>
            <p className="text-xs text-stone-500">Reserved</p>
            <p className="font-semibold text-amber-800">
              {inventory.reserved}
            </p>
          </div>

          <div>
            <p className="text-xs text-stone-500">Available</p>
            <p className="font-semibold text-stone-900">
              {inventory.availableStock}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label
            htmlFor="adjustment-type"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Adjustment type
          </label>

          <select
            id="adjustment-type"
            value={type}
            onChange={(event) => {
              setType(event.target.value as InventoryAdjustmentType);
              setQuantity("");
              setValidationError("");
            }}
            disabled={adjustmentMutation.isPending}
            className="w-full rounded-lg border border-stone-300 bg-white px-4 py-3 text-sm outline-none focus:border-amber-700"
          >
            <option value="RESTOCK">Restock</option>
            <option value="RETURN">Customer return</option>
            <option value="ADJUSTMENT">Manual adjustment</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="adjustment-quantity"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Quantity
          </label>

          <input
            id="adjustment-quantity"
            type="number"
            step="1"
            value={quantity}
            onChange={(event) => {
              setQuantity(event.target.value);
              setValidationError("");
            }}
            disabled={adjustmentMutation.isPending}
            placeholder={
              type === "ADJUSTMENT"
                ? "Enter positive or negative quantity"
                : "Enter quantity to add"
            }
            className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-amber-700"
          />

          <p className="mt-1 text-xs text-stone-500">
            {type === "ADJUSTMENT"
              ? "Use a negative number to remove stock."
              : "Enter a positive whole number."}
          </p>
        </div>

        <div>
          <label
            htmlFor="adjustment-note"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Note (optional)
          </label>

          <textarea
            id="adjustment-note"
            value={note}
            onChange={(event) => setNote(event.target.value)}
            maxLength={500}
            rows={3}
            disabled={adjustmentMutation.isPending}
            placeholder="Reason for this adjustment..."
            className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none focus:border-amber-700"
          />
        </div>

        {(validationError || adjustmentMutation.isError) && (
          <p role="alert" className="text-sm text-red-700">
            {validationError ||
              getErrorMessage(adjustmentMutation.error)}
          </p>
        )}

        <div className="flex flex-wrap gap-3">
          <button
            type="submit"
            disabled={adjustmentMutation.isPending}
            className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {adjustmentMutation.isPending
              ? "Saving..."
              : "Save adjustment"}
          </button>

          <button
            type="button"
            onClick={onCancel}
            disabled={adjustmentMutation.isPending}
            className="rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-50 disabled:opacity-50"
          >
            Cancel
          </button>
        </div>
      </form>
    </section>
  );
}
