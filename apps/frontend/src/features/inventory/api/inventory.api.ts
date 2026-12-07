
import { api } from "../../../lib/api/client";
import type { ApiResponse } from "../../auth/types/auth.types";

import type {
  Inventory,
  InventoryAdjustmentInput,
  InventoryAdjustmentResponse,
  InventoryListParams,
  InventoryListResponse,
} from "../types/inventory.types";

export async function getInventory(
  params: InventoryListParams,
): Promise<InventoryListResponse> {
  const { data } = await api.get<
    ApiResponse<InventoryListResponse>
  >("/inventory", { params });

  return data.data;
}

export async function getInventoryByVariantId(
  variantId: string,
): Promise<Inventory> {
  const { data } = await api.get<
    ApiResponse<{ inventory: Inventory }>
  >(`/inventory/${variantId}`);

  return data.data.inventory;
}

export async function adjustInventory(
  variantId: string,
  input: InventoryAdjustmentInput,
): Promise<InventoryAdjustmentResponse> {
  const { data } = await api.post<
    ApiResponse<InventoryAdjustmentResponse>
  >(`/inventory/${variantId}/adjustments`, input);

  return data.data;
}
