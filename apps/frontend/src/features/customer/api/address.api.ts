import { api } from '../../../lib/api/client'
import type { ApiResponse, MessageResponse } from '../../auth/types/auth.types'
import type {
  CreateAddressInput,
  CustomerAddress,
  UpdateAddressInput,
} from '../types/address.types'

interface AddressListResponse {
  addresses: CustomerAddress[]
}

interface AddressResponse {
  address: CustomerAddress
}

export async function getCustomerAddresses(): Promise<CustomerAddress[]> {
  const { data } = await api.get<ApiResponse<AddressListResponse>>(
    '/customers/addresses',
  )

  return data.data.addresses
}

export async function createCustomerAddress(
  input: CreateAddressInput,
): Promise<CustomerAddress> {
  const { data } = await api.post<ApiResponse<AddressResponse>>(
    '/customers/addresses',
    input,
  )

  return data.data.address
}

export async function updateCustomerAddress(
  addressId: string,
  input: UpdateAddressInput,
): Promise<CustomerAddress> {
  const { data } = await api.patch<ApiResponse<AddressResponse>>(
    `/customers/addresses/${addressId}`,
    input,
  )

  return data.data.address
}

export async function deleteCustomerAddress(
  addressId: string,
): Promise<MessageResponse> {
  const { data } = await api.delete<MessageResponse>(
    `/customers/addresses/${addressId}`,
  )

  return data
}