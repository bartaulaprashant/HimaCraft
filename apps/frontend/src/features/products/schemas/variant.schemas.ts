
import { z } from 'zod'

export const variantSchema = z.object({
  sku: z.string().trim().min(1, 'SKU is required').max(100),
  name: z.string().trim().min(1, 'Variant name is required').max(120),
  size: z.string().trim().max(50).optional(),
  color: z.string().trim().max(50).optional(),
  price: z.coerce.number().int().min(0, 'Price cannot be negative'),
  compareAtPrice: z.preprocess(
    (value) => value === '' || value === undefined ? null : Number(value),
    z.number().int().min(0).nullable(),
  ),
  currency: z.string().trim().toUpperCase().regex(
    /^[A-Z]{3}$/,
    'Use a three-letter currency code',
  ),
}).strict()

export type VariantFormInput = z.infer<typeof variantSchema>
