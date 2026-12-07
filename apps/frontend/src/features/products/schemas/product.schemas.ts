import { z } from 'zod'

export const productSchema = z
  .object({
    categoryId: z.string().uuid('Select a category'),

    artisanId: z
      .union([z.string().uuid(), z.literal('')])
      .optional(),

    name: z
      .string()
      .trim()
      .min(1, 'Product name is required')
      .max(120),

    slug: z
      .string()
      .trim()
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Use lowercase letters, numbers and hyphens',
      )
      .optional()
      .or(z.literal('')),

    description: z
      .string()
      .trim()
      .min(1, 'Product description is required')
      .max(5000),

    material: z.string().trim().max(120).optional(),

    origin: z
      .string()
      .trim()
      .min(1, 'Origin is required')
      .max(100),

    careInstructions: z.string().trim().max(2000).optional(),

    status: z.enum(['DRAFT', 'ACTIVE', 'ARCHIVED']),

    isFeatured: z.boolean(),
  })
  .strict()

export type ProductFormInput = z.infer<typeof productSchema>