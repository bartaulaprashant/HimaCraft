
import type { DashboardOverview } from "../types/admin.types";
import {
  formatCurrency,
  formatDate,
} from "../utils/dashboard-formatters";
import { DashboardSection } from "./dashboard-section";

interface RecentOrdersCardProps {
  orders: DashboardOverview["recentOrders"];
}

const statusStyles: Record<string, string> = {
  PENDING: "bg-amber-50 text-amber-700",
  CONFIRMED: "bg-blue-50 text-blue-700",
  PROCESSING: "bg-violet-50 text-violet-700",
  SHIPPED: "bg-indigo-50 text-indigo-700",
  DELIVERED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-rose-50 text-rose-700",
  REFUNDED: "bg-stone-100 text-stone-700",
};

export function RecentOrdersCard({ orders }: RecentOrdersCardProps) {
  return (
    <DashboardSection
      title="Recent orders"
      description="Latest customer orders across all statuses"
    >
      {orders.length === 0 ? (
        <p className="py-8 text-center text-sm text-stone-500">
          No orders have been placed yet.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] text-left">
            <thead>
              <tr className="border-b border-stone-100 text-xs uppercase tracking-wide text-stone-400">
                <th className="pb-3 pr-4 font-medium">Order</th>
                <th className="pb-3 pr-4 font-medium">Customer</th>
                <th className="pb-3 pr-4 font-medium">Status</th>
                <th className="pb-3 pr-4 text-right font-medium">Total</th>
                <th className="pb-3 text-right font-medium">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-stone-100">
              {orders.map((order) => (
                <tr key={order.id}>
                  <td className="py-3 pr-4">
                    <p className="text-sm font-semibold text-stone-900">
                      {order.orderNumber}
                    </p>
                    <p className="mt-0.5 text-xs text-stone-400">
                      {order._count.items} items
                    </p>
                  </td>

                  <td className="py-3 pr-4">
                    <p className="text-sm font-medium text-stone-700">
                      {order.user.firstName} {order.user.lastName}
                    </p>
                    <p className="max-w-[180px] truncate text-xs text-stone-400">
                      {order.user.email}
                    </p>
                  </td>

                  <td className="py-3 pr-4">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                        statusStyles[order.status] ?? "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {order.status.charAt(0) +
                        order.status.slice(1).toLowerCase()}
                    </span>
                  </td>

                  <td className="py-3 pr-4 text-right text-sm font-semibold tabular-nums text-stone-800">
                    {formatCurrency(order.total, order.currency)}
                  </td>

                  <td className="py-3 text-right text-xs text-stone-500">
                    {formatDate(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </DashboardSection>
  );
}
