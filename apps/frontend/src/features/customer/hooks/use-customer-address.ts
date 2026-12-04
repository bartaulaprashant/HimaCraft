import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query'
import {
  createCustomerAddress,
  deleteCustomerAddress,
  getCustomerAddresses,
  updateCustomerAddress,
} from '../api/address.api'
import type {
  CreateAddressInput,
  UpdateAddressInput,
} from '../types/address.types'

export const CUSTOMER_ADDRESSES_QUERY_KEY = [
  'customer',
  'addresses',
] as const

export function useCustomerAddresses() {
  return useQuery({
    queryKey: CUSTOMER_ADDRESSES_QUERY_KEY,
    queryFn: getCustomerAddresses,
  })
}

export function useCreateCustomerAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateAddressInput) =>
      createCustomerAddress(input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CUSTOMER_ADDRESSES_QUERY_KEY,
      })
    },
  })
}

export function useUpdateCustomerAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      addressId,
      input,
    }: {
      addressId: string
      input: UpdateAddressInput
    }) => updateCustomerAddress(addressId, input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CUSTOMER_ADDRESSES_QUERY_KEY,
      })
    },
  })
}

export function useDeleteCustomerAddress() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (addressId: string) =>
      deleteCustomerAddress(addressId),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: CUSTOMER_ADDRESSES_QUERY_KEY,
      })
    },
  })
}