
import { Link } from "react-router-dom";
import type { DashboardOverview } from "../types/admin.types";
import { formatNumber } from "../utils/dashboard-formatters";
import { DashboardSection } from "./dashboard-section";

interface TopProductsCardProps {
  products: DashboardOverview["topSellingProducts"];
}

export function TopProductsCard({ products }: TopProductsCardProps) {
  return (
    <DashboardSection
      title="Top-selling products"
      description="Units sold from delivered orders during this period"
      action={
        <Link
          to="/admin/products"
          className="text-sm font-semibold text-brand-700 hover:text-brand-800"
        >
          View products
        </Link>
      }
    >
      {products.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-500">
          No delivered product sales in this period.
        </p>
      ) : (
        <div className="divide-y divide-stone-100">
          {products.map((product, index) => (
            <div
              key={`${product.productName}-${product.currency}`}
              className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-stone-100 text-xs font-semibold text-stone-600">
                  {index + 1}
                </span>
                <p className="truncate text-sm font-medium text-stone-800">
                  {product.productName}
                </p>
              </div>

              <span className="shrink-0 text-sm font-semibold tabular-nums text-stone-900">
                {formatNumber(product.unitsSold)} sold
              </span>
            </div>
          ))}
        </div>
      )}
    </DashboardSection>
  );
}
