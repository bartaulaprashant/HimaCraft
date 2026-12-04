import { z } from 'zod'

export const addressSchema = z.object({
  fullName: z.string().trim().min(1, 'Full name is required').max(120),
  phone: z.string().trim().min(1, 'Phone number is required').max(25),
  addressLine1: z.string().trim().min(1, 'Address is required').max(200),
  addressLine2: z.string().trim().max(200).nullable(),
  city: z.string().trim().min(1, 'City is required').max(100),
  state: z.string().trim().max(100).nullable(),
  postalCode: z.string().trim().max(20).nullable(),
  country: z.string().trim().min(1, 'Country is required').max(100),
  isDefault: z.boolean(),
}).strict()

export type AddressFormInput = z.infer<typeof addressSchema>