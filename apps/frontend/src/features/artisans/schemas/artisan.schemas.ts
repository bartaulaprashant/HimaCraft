import { z } from 'zod'

export const artisanSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'Artisan name is required')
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

    bio: z
      .string()
      .trim()
      .max(3000)
      .nullable()
      .optional(),

    location: z
      .string()
      .trim()
      .max(120)
      .nullable()
      .optional(),

    imageUrl: z
      .union([
        z.string().url('Enter a valid image URL'),
        z.literal(''),
        z.null(),
      ])
      .optional(),

    isVerified: z.boolean().optional(),
    isActive: z.boolean().optional(),
  })
  .strict()

export type ArtisanFormInput = z.infer<typeof artisanSchema>