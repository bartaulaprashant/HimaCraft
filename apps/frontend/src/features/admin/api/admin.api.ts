
import { api } from "../../../lib/api/client";
import type { ApiResponse } from "../../auth/types/auth.types";

import type {
  DashboardOverview,
  DashboardPeriod,
  InventoryInsights,
  SalesAnalytics,
} from "../types/admin.types";

export async function getDashboardOverview(
  period: DashboardPeriod,
): Promise<DashboardOverview> {
  const { data } = await api.get<ApiResponse<DashboardOverview>>(
    "/admin/dashboard",
    { params: { period } },
  );

  return data.data;
}

export async function getSalesAnalytics(
  period: DashboardPeriod,
): Promise<SalesAnalytics> {
  const { data } = await api.get<ApiResponse<SalesAnalytics>>(
    "/admin/analytics/sales",
    { params: { period } },
  );

  return data.data;
}

export async function getInventoryInsights(): Promise<InventoryInsights> {
  const { data } = await api.get<ApiResponse<InventoryInsights>>(
    "/admin/inventory/insights",
  );

  return data.data;
}
