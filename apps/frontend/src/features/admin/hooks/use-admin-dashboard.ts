
import { useQuery } from "@tanstack/react-query";

import {
  getDashboardOverview,
  getInventoryInsights,
  getSalesAnalytics,
} from "../api/admin.api";

import type { DashboardPeriod } from "../types/admin.types";

export const ADMIN_DASHBOARD_QUERY_KEY = ["admin", "dashboard"] as const;

export function useAdminDashboard(period: DashboardPeriod) {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "overview", period],
    queryFn: () => getDashboardOverview(period),
  });
}

export function useAdminSalesAnalytics(period: DashboardPeriod) {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "sales", period],
    queryFn: () => getSalesAnalytics(period),
  });
}

export function useAdminInventoryInsights() {
  return useQuery({
    queryKey: [...ADMIN_DASHBOARD_QUERY_KEY, "inventory"],
    queryFn: getInventoryInsights,
  });
}
