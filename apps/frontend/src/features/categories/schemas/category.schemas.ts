import { z } from 'zod'

export const categorySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Category name is required')
      .max(120),

    slug: z
      .string()
      .trim()
      .min(1)
      .max(120)
      .regex(
        /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
        'Use lowercase letters, numbers and hyphens',
      )
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000)
      .nullable()
      .optional(),

    imageUrl: z
      .union([
        z.string().url('Enter a valid image URL'),
        z.literal(''),
        z.null(),
      ])
      .optional(),

    parentId: z
      .union([z.string().uuid(), z.literal(''), z.null()])
      .optional(),

    sortOrder: z
      .number()
      .int()
      .min(0, 'Sort order cannot be negative')
      .optional(),

    isActive: z.boolean().optional(),
  })
  .strict()

export type CategoryFormInput = z.infer<typeof categorySchema>