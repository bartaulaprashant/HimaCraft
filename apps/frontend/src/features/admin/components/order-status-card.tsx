
import type { OrderStatus } from "../types/admin.types";
import { DashboardSection } from "./dashboard-section";
import { formatNumber } from "../utils/dashboard-formatters";

interface OrderStatusCardProps {
  orders: Partial<Record<OrderStatus, number>> & {
    total: number;
    createdDuringPeriod: number;
  };
}

const statuses: { key: OrderStatus; label: string; color: string }[] = [
  { key: "PENDING", label: "Pending", color: "bg-amber-500" },
  { key: "CONFIRMED", label: "Confirmed", color: "bg-blue-500" },
  { key: "PROCESSING", label: "Processing", color: "bg-violet-500" },
  { key: "SHIPPED", label: "Shipped", color: "bg-indigo-500" },
  { key: "DELIVERED", label: "Delivered", color: "bg-emerald-500" },
  { key: "CANCELLED", label: "Cancelled", color: "bg-rose-500" },
  { key: "REFUNDED", label: "Refunded", color: "bg-stone-500" },
];

export function OrderStatusCard({ orders }: OrderStatusCardProps) {
  return (
    <DashboardSection
      title="Order status"
      description="Current distribution of all orders"
    >
      <div className="space-y-4">
        {statuses.map((status) => {
          const count = orders[status.key] ?? 0;
          const percentage =
            orders.total > 0 ? (count / orders.total) * 100 : 0;

          return (
            <div key={status.key}>
              <div className="mb-1.5 flex items-center justify-between text-sm">
                <span className="font-medium text-stone-600">
                  {status.label}
                </span>
                <span className="tabular-nums text-stone-900">
                  {formatNumber(count)}
                </span>
              </div>

              <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                <div
                  className={`h-full rounded-full transition-all ${status.color}`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 border-t border-stone-100 pt-4">
        <div className="flex items-center justify-between text-sm">
          <span className="text-stone-500">All-time orders</span>
          <span className="font-semibold tabular-nums text-stone-900">
            {formatNumber(orders.total)}
          </span>
        </div>
      </div>
    </DashboardSection>
  );
}
