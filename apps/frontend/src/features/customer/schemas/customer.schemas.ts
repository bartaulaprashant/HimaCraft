import { z } from 'zod'

export const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1, 'First name is required').max(80),
    lastName: z.string().trim().min(1, 'Last name is required').max(80),
    phone: z.union([
      z.string().trim().min(1).max(25),
      z.literal(''),
      z.null(),
    ]),
  })
  .strict()

export type UpdateProfileFormInput = z.infer<
  typeof updateProfileSchema
>