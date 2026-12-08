
import { useState } from "react";
import {
  Boxes,
  FolderTree,
  Hammer,
  Package,
  ShoppingBag,
  Users,
  Wallet,
} from "lucide-react";
import { Link } from "react-router-dom";

import { DashboardHeader } from "../components/dashboard-header";
import { DashboardStatCard } from "../components/dashboard-stat-card";
import { SalesChart } from "../components/sales-chart";
import { OrderStatusCard } from "../components/order-status-card";
import { InventoryHealthCard } from "../components/inventory-health-card";
import { TopProductsCard } from "../components/top-products-card";
import { RecentOrdersCard } from "../components/recent-orders-card";

import {
  useAdminDashboard,
  useAdminSalesAnalytics,
  useAdminInventoryInsights,
} from "../hooks/use-admin-dashboard";

import type { DashboardPeriod } from "../types/admin.types";
import { formatCurrency, formatNumber } from "../utils/dashboard-formatters";

const shortcuts = [
  {
    title: "Products",
    description: "Manage your product catalog",
    href: "/admin/products",
    icon: Package,
  },
  {
    title: "Categories",
    description: "Organize your product categories",
    href: "/admin/categories",
    icon: FolderTree,
  },
  {
    title: "Artisans",
    description: "Manage artisan profiles",
    href: "/admin/artisans",
    icon: Hammer,
  },
  {
    title: "Inventory",
    description: "Monitor stock and availability",
    href: "/admin/inventory",
    icon: Boxes,
  },
];

function QueryError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div className="rounded-xl border border-rose-200 bg-rose-50 p-4">
      <p className="text-sm text-rose-700">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 text-sm font-semibold text-rose-800 underline underline-offset-2"
      >
        Try again
      </button>
    </div>
  );
}

function LoadingPanel({ label }: { label: string }) {
  return (
    <div className="flex min-h-40 items-center justify-center rounded-2xl border border-stone-200 bg-white p-6">
      <p className="text-sm text-stone-500">Loading {label}...</p>
    </div>
  );
}

export function AdminOverviewPage() {
  const [period, setPeriod] = useState<DashboardPeriod>("30d");

  const dashboardQuery = useAdminDashboard(period);
  const salesQuery = useAdminSalesAnalytics(period);
  const inventoryQuery = useAdminInventoryInsights();

  const dashboard = dashboardQuery.data;

  const revenueDescription =
    dashboard?.revenue.length
      ? dashboard.revenue
          .map(
            (item) =>
              `${item.currency}: ${formatCurrency(item.net, item.currency)}`,
          )
          .join(" · ")
      : "No collected Stripe revenue in this period";

  return (
    <div className="mx-auto max-w-[1500px] space-y-8 px-4 py-8 sm:px-7 sm:py-10 lg:px-10">
      <DashboardHeader period={period} onPeriodChange={setPeriod} />

      {/* Overview metrics */}
      {dashboardQuery.isPending ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <LoadingPanel key={index} label="overview" />
          ))}
        </div>
      ) : dashboardQuery.isError ? (
        <QueryError
          message="Unable to load dashboard overview."
          onRetry={() => void dashboardQuery.refetch()}
        />
      ) : dashboard ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            label="Total customers"
            value={formatNumber(dashboard.customers.total)}
            description="Registered customer accounts"
            icon={Users}
          />
          <DashboardStatCard
            label="Orders"
            value={formatNumber(dashboard.orders.createdDuringPeriod)}
            description={`Placed in the selected ${period} period`}
            icon={ShoppingBag}
          />
          <DashboardStatCard
            label="Net collected revenue"
            value={
              dashboard.revenue.length === 1
                ? formatCurrency(
                    dashboard.revenue[0].net,
                    dashboard.revenue[0].currency,
                  )
                : dashboard.revenue.length > 1
                  ? "Multiple currencies"
                  : "—"
            }
            description={revenueDescription}
            icon={Wallet}
          />
          <DashboardStatCard
            label="Active products"
            value={formatNumber(dashboard.products.ACTIVE ?? 0)}
            description="Currently published products"
            icon={Package}
          />
        </div>
      ) : null}

      {/* Sales and order status */}
      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0">
          {salesQuery.isPending ? (
            <LoadingPanel label="sales analytics" />
          ) : salesQuery.isError ? (
            <QueryError
              message="Unable to load sales analytics."
              onRetry={() => void salesQuery.refetch()}
            />
          ) : salesQuery.data ? (
            <SalesChart analytics={salesQuery.data} />
          ) : null}
        </div>

        <div className="min-w-0">
          {dashboardQuery.isPending ? (
            <LoadingPanel label="order status" />
          ) : dashboardQuery.isError ? (
            <QueryError
              message="Unable to load order status."
              onRetry={() => void dashboardQuery.refetch()}
            />
          ) : dashboard ? (
            <OrderStatusCard orders={dashboard.orders} />
          ) : null}
        </div>
      </div>

      {/* Inventory and top products */}
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="min-w-0">
          {inventoryQuery.isPending ? (
            <LoadingPanel label="inventory insights" />
          ) : inventoryQuery.isError ? (
            <QueryError
              message="Unable to load inventory insights."
              onRetry={() => void inventoryQuery.refetch()}
            />
          ) : inventoryQuery.data ? (
            <InventoryHealthCard inventory={inventoryQuery.data} />
          ) : null}
        </div>

        <div className="min-w-0">
          {dashboardQuery.isPending ? (
            <LoadingPanel label="top-selling products" />
          ) : dashboardQuery.isError ? (
            <QueryError
              message="Unable to load top-selling products."
              onRetry={() => void dashboardQuery.refetch()}
            />
          ) : dashboard ? (
            <TopProductsCard products={dashboard.topSellingProducts} />
          ) : null}
        </div>
      </div>

      {/* Recent orders */}
      {dashboardQuery.isPending ? (
        <LoadingPanel label="recent orders" />
      ) : dashboardQuery.isError ? (
        <QueryError
          message="Unable to load recent orders."
          onRetry={() => void dashboardQuery.refetch()}
        />
      ) : dashboard ? (
        <RecentOrdersCard orders={dashboard.recentOrders} />
      ) : null}

      {/* Management shortcuts */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-stone-900">
            Management
          </h2>
          <p className="mt-1 text-sm text-stone-500">
            Quick access to your store management tools
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {shortcuts.map((shortcut) => {
            const Icon = shortcut.icon;

            return (
              <Link
                key={shortcut.href}
                to={shortcut.href}
                className="group rounded-2xl border border-stone-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-sm"
              >
                <span className="mb-4 inline-flex rounded-xl bg-stone-100 p-3 text-stone-700 transition group-hover:bg-brand-50 group-hover:text-brand-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="font-semibold text-stone-900">
                  {shortcut.title}
                </h3>
                <p className="mt-1 text-sm text-stone-500">
                  {shortcut.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}
