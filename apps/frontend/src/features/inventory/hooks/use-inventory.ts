
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  adjustInventory,
  getInventory,
  getInventoryByVariantId,
} from "../api/inventory.api";

import type {
  InventoryAdjustmentInput,
  InventoryListParams,
} from "../types/inventory.types";

export const INVENTORY_QUERY_KEY = ["inventory"] as const;

export function useInventory(params: InventoryListParams) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, params],
    queryFn: () => getInventory(params),
  });
}

export function useInventoryByVariantId(variantId: string) {
  return useQuery({
    queryKey: [...INVENTORY_QUERY_KEY, "detail", variantId],
    queryFn: () => getInventoryByVariantId(variantId),
    enabled: Boolean(variantId),
  });
}

export function useAdjustInventory(variantId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: InventoryAdjustmentInput) =>
      adjustInventory(variantId, input),

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: INVENTORY_QUERY_KEY,
      });
    },
  });
}
