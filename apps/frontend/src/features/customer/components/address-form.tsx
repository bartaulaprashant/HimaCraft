import { useState, type FormEvent } from 'react'
import { addressSchema } from '../schemas/address.schemas'
import type {
  AddressFormInput,
} from '../schemas/address.schemas'
import type { CustomerAddress } from '../types/address.types'

interface AddressFormProps {
  address?: CustomerAddress
  onSubmit: (input: AddressFormInput) => void
  onCancel: () => void
  isPending: boolean
  error: string | null
}

interface AddressFormValues {
  fullName: string
  phone: string
  addressLine1: string
  addressLine2: string
  city: string
  state: string
  postalCode: string
  country: string
  isDefault: boolean
}

const emptyValues: AddressFormValues = {
  fullName: '',
  phone: '',
  addressLine1: '',
  addressLine2: '',
  city: '',
  state: '',
  postalCode: '',
  country: '',
  isDefault: false,
}

function getInitialValues(
  address?: CustomerAddress,
): AddressFormValues {
  if (!address) return emptyValues

  return {
    fullName: address.fullName,
    phone: address.phone,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 ?? '',
    city: address.city,
    state: address.state ?? '',
    postalCode: address.postalCode ?? '',
    country: address.country,
    isDefault: address.isDefault,
  }
}

const inputClassName =
  'w-full rounded-lg border border-stone-300 px-4 py-3 text-sm outline-none transition focus:border-amber-700 focus:ring-2 focus:ring-amber-700/10'

const labelClassName =
  'mb-2 block text-sm font-medium text-stone-700'

export function AddressForm({
  address,
  onSubmit,
  onCancel,
  isPending,
  error,
}: AddressFormProps) {
  const [values, setValues] = useState<AddressFormValues>(
    () => getInitialValues(address),
  )

  const [validationError, setValidationError] = useState<string | null>(
    null,
  )

  function handleChange(
    field: keyof AddressFormValues,
    value: string | boolean,
  ) {
    setValues((current) => ({
      ...current,
      [field]: value,
    }))

    setValidationError(null)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setValidationError(null)

    const result = addressSchema.safeParse({
      ...values,
      addressLine2: values.addressLine2.trim() || null,
      state: values.state.trim() || null,
      postalCode: values.postalCode.trim() || null,
    })

    if (!result.success) {
      setValidationError(
        result.error.issues[0]?.message ?? 'Please check your address details.',
      )
      return
    }

    onSubmit(result.data)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="address-full-name" className={labelClassName}>
            Full name
          </label>
          <input
            id="address-full-name"
            className={inputClassName}
            value={values.fullName}
            onChange={(event) =>
              handleChange('fullName', event.target.value)
            }
            maxLength={120}
            required
          />
        </div>

        <div>
          <label htmlFor="address-phone" className={labelClassName}>
            Phone number
          </label>
          <input
            id="address-phone"
            type="tel"
            className={inputClassName}
            value={values.phone}
            onChange={(event) =>
              handleChange('phone', event.target.value)
            }
            maxLength={25}
            required
          />
        </div>
      </div>

      <div>
        <label htmlFor="address-line-1" className={labelClassName}>
          Address line 1
        </label>
        <input
          id="address-line-1"
          className={inputClassName}
          value={values.addressLine1}
          onChange={(event) =>
            handleChange('addressLine1', event.target.value)
          }
          maxLength={200}
          placeholder="House number, street, area"
          required
        />
      </div>

      <div>
        <label htmlFor="address-line-2" className={labelClassName}>
          Address line 2 (optional)
        </label>
        <input
          id="address-line-2"
          className={inputClassName}
          value={values.addressLine2}
          onChange={(event) =>
            handleChange('addressLine2', event.target.value)
          }
          maxLength={200}
          placeholder="Apartment, landmark, etc."
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="address-city" className={labelClassName}>
            City
          </label>
          <input
            id="address-city"
            className={inputClassName}
            value={values.city}
            onChange={(event) =>
              handleChange('city', event.target.value)
            }
            maxLength={100}
            required
          />
        </div>

        <div>
          <label htmlFor="address-state" className={labelClassName}>
            State / Province (optional)
          </label>
          <input
            id="address-state"
            className={inputClassName}
            value={values.state}
            onChange={(event) =>
              handleChange('state', event.target.value)
            }
            maxLength={100}
          />
        </div>

        <div>
          <label htmlFor="address-postal-code" className={labelClassName}>
            Postal code (optional)
          </label>
          <input
            id="address-postal-code"
            className={inputClassName}
            value={values.postalCode}
            onChange={(event) =>
              handleChange('postalCode', event.target.value)
            }
            maxLength={20}
          />
        </div>

        <div>
          <label htmlFor="address-country" className={labelClassName}>
            Country
          </label>
          <input
            id="address-country"
            className={inputClassName}
            value={values.country}
            onChange={(event) =>
              handleChange('country', event.target.value)
            }
            maxLength={100}
            required
          />
        </div>
      </div>

      <label className="flex items-center gap-3 text-sm text-stone-700">
        <input
          type="checkbox"
          checked={values.isDefault}
          disabled={Boolean(address?.isDefault)}
          onChange={(event) =>
            handleChange('isDefault', event.target.checked)
          }
          className="h-4 w-4 rounded border-stone-300 accent-stone-900"
        />
        Make this my default address
      </label>

      {address?.isDefault && (
        <p className="text-xs text-stone-500">
          This is already your default address. Choose another address to
          change your default.
        </p>
      )}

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
          disabled={isPending}
          className="rounded-lg bg-stone-900 px-5 py-3 text-sm font-semibold text-white hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending
            ? 'Saving...'
            : address
              ? 'Save address'
              : 'Add address'}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={isPending}
          className="rounded-lg border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 hover:bg-stone-100 disabled:opacity-60"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}