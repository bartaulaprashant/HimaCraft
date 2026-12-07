
export type InventoryAdjustmentType =
  | "RESTOCK"
  | "RETURN"
  | "ADJUSTMENT";

export interface InventoryVariant {
  id: string;
  sku: string;
  name: string;
  size: string | null;
  color: string | null;
  price: number;
  currency: string;
  isActive: boolean;
  product: {
    id: string;
    name: string;
    slug: string;
  };
}

export interface Inventory {
  id: string;
  variantId: string;
  quantity: number;
  reserved: number;
  availableStock: number;
  updatedAt: string;
  variant: InventoryVariant;
}

export interface InventoryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface InventoryListResponse {
  inventory: Inventory[];
  pagination: InventoryPagination;
}

export interface InventoryListParams {
  page?: number;
  limit?: number;
}

export interface InventoryAdjustmentInput {
  type: InventoryAdjustmentType;
  quantity: number;
  note?: string;
}

export interface InventoryAdjustmentResponse {
  inventory: Inventory;
  movement: {
    id: string;
    variantId: string;
    type: string;
    quantity: number;
    note: string | null;
    createdAt: string;
  };
}
