
import { AlertTriangle, CheckCircle2, Package, PackageX } from "lucide-react";
import { Link } from "react-router-dom";
import type { InventoryInsights } from "../types/admin.types";
import { formatNumber } from "../utils/dashboard-formatters";
import { DashboardSection } from "./dashboard-section";

interface InventoryHealthCardProps {
  inventory: InventoryInsights;
}

export function InventoryHealthCard({
  inventory,
}: InventoryHealthCardProps) {
  const { summary } = inventory;

  const metrics = [
    {
      label: "Available stock",
      value: summary.availableStock,
      icon: Package,
      color: "text-emerald-700 bg-emerald-50",
    },
    {
      label: "Out of stock",
      value: summary.outOfStockVariants,
      icon: PackageX,
      color: "text-rose-700 bg-rose-50",
    },
    {
      label: "Missing inventory records",
      value: summary.missingInventoryVariants,
      icon: AlertTriangle,
      color: "text-amber-700 bg-amber-50",
    },
  ];

  const hasIssues =
    summary.outOfStockVariants > 0 ||
    summary.missingInventoryVariants > 0;

  return (
    <DashboardSection
      title="Inventory health"
      description="Stock availability across product variants"
      action={
        <Link
          to="/admin/inventory"
          className="text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          Manage inventory
        </Link>
      }
    >
      <div className="mb-5 flex items-center gap-3 rounded-xl bg-stone-50 p-4">
        {hasIssues ? (
          <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
        )}

        <div>
          <p className="text-sm font-semibold text-stone-900">
            {hasIssues ? "Inventory needs attention" : "Inventory looks healthy"}
          </p>
          <p className="text-xs text-stone-500">
            {formatNumber(summary.trackedVariants)} tracked variants
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {metrics.map((metric) => {
          const Icon = metric.icon;

          return (
            <div
              key={metric.label}
              className="flex items-center justify-between gap-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className={`rounded-lg p-2 ${metric.color}`}>
                  <Icon className="h-4 w-4" />
                </span>
                <span className="text-sm text-stone-600">{metric.label}</span>
              </div>

              <span className="font-semibold tabular-nums text-stone-900">
                {formatNumber(metric.value)}
              </span>
            </div>
          );
        })}
      </div>
    </DashboardSection>
  );
}
