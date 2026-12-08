
export type DashboardPeriod = "7d" | "30d" | "90d";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

export type ProductStatus = "DRAFT" | "ACTIVE" | "ARCHIVED";

export type MoneyValue = number | string;

export interface DashboardPeriodInfo {
  name: DashboardPeriod;
  start: string;
  end: string;
  timezone?: string;
}

export interface DashboardOverview {
  period: DashboardPeriodInfo;
  customers: {
    total: number;
  };
  products: Partial<Record<ProductStatus, number>> & {
    total: number;
  };
  orders: Partial<Record<OrderStatus, number>> & {
    total: number;
    createdDuringPeriod: number;
  };
  revenue: Array<{
    currency: string;
    gross: MoneyValue;
    refunded: MoneyValue;
    net: MoneyValue;
  }>;
  inventory: {
    activeVariants: number;
    trackedVariants: number;
    availableStock: number;
    outOfStockVariants: number;
  };
  recentOrders: Array<{
    id: string;
    orderNumber: string;
    status: OrderStatus;
    total: MoneyValue;
    currency: string;
    createdAt: string;
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    _count: {
      items: number;
    };
  }>;
  topSellingProducts: Array<{
    productName: string;
    currency: string;
    unitsSold: number;
  }>;
}

export interface SalesAnalytics {
  period: DashboardPeriodInfo;
  orders: Array<{
    date: string;
    count: number;
  }>;
  revenue: Array<{
    currency: string;
    data: Array<{
      date: string;
      gross: number;
      refunded: number;
      net: number;
    }>;
  }>;
}

export interface InventoryInsights {
  summary: {
    trackedVariants: number;
    physicalStock: number;
    reservedStock: number;
    availableStock: number;
    outOfStockVariants: number;
    missingInventoryVariants: number;
  };
  outOfStockVariants: Array<{
    variantId: string;
    sku: string;
    variantName: string;
    productName: string;
    quantity: number;
    reserved: number;
    availableStock: number;
  }>;
  missingInventoryVariants: Array<{
    variantId: string;
    sku: string;
    variantName: string;
    productName: string;
  }>;
}
