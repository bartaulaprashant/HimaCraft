import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import {
  createArtisan,
  deactivateArtisan,
  getArtisans,
  updateArtisan,
} from '../api/artisan.api'

import type {
  CreateArtisanInput,
  UpdateArtisanInput,
} from '../types/artisan.types'

export const ARTISANS_QUERY_KEY = ['artisans', 'admin'] as const

export function useArtisans() {
  return useQuery({
    queryKey: ARTISANS_QUERY_KEY,
    queryFn: getArtisans,
  })
}

export function useCreateArtisan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: CreateArtisanInput) => createArtisan(input),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ARTISANS_QUERY_KEY,
      }),
  })
}

export function useUpdateArtisan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({
      artisanId,
      input,
    }: {
      artisanId: string
      input: UpdateArtisanInput
    }) => updateArtisan(artisanId, input),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ARTISANS_QUERY_KEY,
      }),
  })
}

export function useDeactivateArtisan() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (artisanId: string) => deactivateArtisan(artisanId),

    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: ARTISANS_QUERY_KEY,
      }),
  })
}