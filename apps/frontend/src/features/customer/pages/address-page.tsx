import { useState } from "react";
import { Link } from "react-router-dom";
import { AddressForm } from "../components/address-form";
import {
  useCreateCustomerAddress,
  useCustomerAddresses,
  useDeleteCustomerAddress,
  useUpdateCustomerAddress,
} from "../hooks/use-customer-address";
import type { AddressFormInput } from "../schemas/address.schemas";
import type { CustomerAddress } from "../types/address.types";

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

interface AddressCardProps {
  address: CustomerAddress;
  onEdit: () => void;
  onDelete: () => void;
  onSetDefault: () => void;
  isDeleting: boolean;
  isUpdating: boolean;
}

function AddressCard({
  address,
  onEdit,
  onDelete,
  onSetDefault,
  isDeleting,
  isUpdating,
}: AddressCardProps) {
  return (
    <article className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-stone-900">{address.fullName}</h3>
          <p className="mt-1 text-sm text-stone-600">{address.phone}</p>
        </div>

        {address.isDefault && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-900">
            Default address
          </span>
        )}
      </div>

      <div className="mt-4 space-y-1 text-sm text-stone-600">
        <p>{address.addressLine1}</p>

        {address.addressLine2 && <p>{address.addressLine2}</p>}

        <p>
          {[address.city, address.state, address.postalCode]
            .filter(Boolean)
            .join(", ")}
        </p>

        <p>{address.country}</p>
      </div>

      <div className="mt-5 flex flex-wrap gap-3 border-t border-stone-100 pt-4">
        <button
          type="button"
          onClick={onEdit}
          className="text-sm font-semibold text-stone-800 hover:text-amber-800"
        >
          Edit
        </button>

        {!address.isDefault && (
          <button
            type="button"
            onClick={onSetDefault}
            disabled={isUpdating}
            className="text-sm font-semibold text-amber-800 hover:text-amber-900 disabled:opacity-50"
          >
            {isUpdating ? "Updating..." : "Set as default"}
          </button>
        )}

        <button
          type="button"
          onClick={onDelete}
          disabled={isDeleting}
          className="text-sm font-semibold text-red-700 hover:text-red-800 disabled:opacity-50"
        >
          {isDeleting ? "Deleting..." : "Delete"}
        </button>
      </div>
    </article>
  );
}

export function AddressesPage() {
  const addressesQuery = useCustomerAddresses();
  const createMutation = useCreateCustomerAddress();
  const updateMutation = useUpdateCustomerAddress();
  const deleteMutation = useDeleteCustomerAddress();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState<CustomerAddress | null>(
    null,
  );

  function closeForm() {
    setShowCreateForm(false);
    setEditingAddress(null);
  }

  function handleCreate(input: AddressFormInput) {
    createMutation.mutate(input, {
      onSuccess: closeForm,
    });
  }

  function handleUpdate(input: AddressFormInput) {
    if (!editingAddress) return;

    updateMutation.mutate(
      {
        addressId: editingAddress.id,
        input,
      },
      {
        onSuccess: closeForm,
      },
    );
  }

  function handleDelete(address: CustomerAddress) {
    const confirmed = window.confirm(
      `Delete the address for ${address.fullName}?`,
    );

    if (!confirmed) return;

    deleteMutation.mutate(address.id);
  }

  function handleSetDefault(address: CustomerAddress) {
    updateMutation.mutate({
      addressId: address.id,
      input: { isDefault: true },
    });
  }

  const addresses = addressesQuery.data ?? [];
  const formError = showCreateForm
    ? createMutation.isError
      ? getErrorMessage(createMutation.error)
      : null
    : updateMutation.isError
      ? getErrorMessage(updateMutation.error)
      : null;

  return (
    <main className="min-h-screen bg-stone-50 px-6 py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <Link
            to="/profile"
            className="text-sm font-medium text-amber-800 hover:text-amber-900"
          >
            ← Back to profile
          </Link>

          <div className="mt-5 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight text-stone-900">
                My addresses
              </h1>

              <p className="mt-2 text-sm text-stone-600">
                Manage your delivery addresses.
              </p>
            </div>

            {!showCreateForm && !editingAddress && (
              <button
                type="button"
                onClick={() => {
                  createMutation.reset();
                  setShowCreateForm(true);
                }}
                className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Add new address
              </button>
            )}
          </div>
        </div>

        {showCreateForm && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Add a new address
            </h2>

            <AddressForm
              onSubmit={handleCreate}
              onCancel={closeForm}
              isPending={createMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {editingAddress && (
          <section className="mb-8 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="mb-6 text-lg font-semibold text-stone-900">
              Edit address
            </h2>

            <AddressForm
              key={editingAddress.id}
              address={editingAddress}
              onSubmit={handleUpdate}
              onCancel={closeForm}
              isPending={updateMutation.isPending}
              error={formError}
            />
          </section>
        )}

        {addressesQuery.isPending && (
          <p className="text-sm text-stone-500">Loading your addresses...</p>
        )}

        {addressesQuery.isError && (
          <div className="rounded-xl border border-red-200 bg-white p-6">
            <p className="text-sm text-red-700">
              {getErrorMessage(addressesQuery.error)}
            </p>

            <button
              type="button"
              onClick={() => void addressesQuery.refetch()}
              className="mt-4 text-sm font-semibold text-stone-900 underline"
            >
              Try again
            </button>
          </div>
        )}

        {addressesQuery.isSuccess &&
          addresses.length === 0 &&
          !showCreateForm && (
            <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-12 text-center">
              <h2 className="font-semibold text-stone-900">
                No saved addresses
              </h2>

              <p className="mt-2 text-sm text-stone-600">
                Add a delivery address to get started.
              </p>

              <button
                type="button"
                onClick={() => setShowCreateForm(true)}
                className="mt-5 rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800"
              >
                Add your first address
              </button>
            </div>
          )}

        {addressesQuery.isSuccess && addresses.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2">
            {addresses.map((address) => (
              <AddressCard
                key={address.id}
                address={address}
                onEdit={() => {
                  updateMutation.reset();
                  setShowCreateForm(false);
                  setEditingAddress(address);
                }}
                onDelete={() => handleDelete(address)}
                onSetDefault={() => handleSetDefault(address)}
                isDeleting={
                  deleteMutation.isPending &&
                  deleteMutation.variables === address.id
                }
                isUpdating={
                  updateMutation.isPending &&
                  updateMutation.variables?.addressId === address.id
                }
              />
            ))}
          </div>
        )}

        {updateMutation.isError && !editingAddress && !showCreateForm && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(updateMutation.error)}
          </p>
        )}

        {deleteMutation.isError && (
          <p role="alert" className="mt-5 text-sm text-red-700">
            {getErrorMessage(deleteMutation.error)}
          </p>
        )}
      </div>
    </main>
  );
}
