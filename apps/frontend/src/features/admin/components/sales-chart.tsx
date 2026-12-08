import { useMemo, useState } from "react";
import type { SalesAnalytics } from "../types/admin.types";
import { formatCurrency, formatShortDate } from "../utils/dashboard-formatters";
import { DashboardSection } from "./dashboard-section";

interface SalesChartProps {
  analytics: SalesAnalytics;
}

const WIDTH = 720;
const HEIGHT = 230;
const PADDING = 24;

export function SalesChart({ analytics }: SalesChartProps) {
  const currencies = analytics.revenue;
  const [selectedCurrency, setSelectedCurrency] = useState(
    currencies[0]?.currency ?? "",
  );

  const activeRevenue =
    currencies.find((item) => item.currency === selectedCurrency) ??
    currencies[0];

  const chartData = useMemo(() => {
    const values = activeRevenue?.data ?? [];
    const max = Math.max(1, ...values.map((item) => item.net));
    const min = Math.min(0, ...values.map((item) => item.net));
    const range = Math.max(1, max - min);

    const points = values.map((item, index) => {
      const x =
        values.length <= 1
          ? WIDTH / 2
          : PADDING +
            (index / (values.length - 1)) * (WIDTH - PADDING * 2);

      const y =
        HEIGHT -
        PADDING -
        ((item.net - min) / range) * (HEIGHT - PADDING * 2);

      return { x, y, ...item };
    });

    return {
      points,
      path: points
        .map((point, index) =>
          `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
        )
        .join(" "),
    };
  }, [activeRevenue]);

  const orderTotal = analytics.orders.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const revenueTotal = activeRevenue?.data.reduce(
    (sum, item) => sum + item.net,
    0,
  ) ?? 0;

  return (
    <DashboardSection
      title="Sales performance"
      description="Net collected revenue and orders over time"
      action={
        currencies.length > 0 ? (
          <select
            aria-label="Revenue currency"
            value={activeRevenue?.currency ?? ""}
            onChange={(event) => setSelectedCurrency(event.target.value)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs font-semibold text-stone-700 outline-none focus:border-brand-500"
          >
            {currencies.map((item) => (
              <option key={item.currency} value={item.currency}>
                {item.currency}
              </option>
            ))}
          </select>
        ) : undefined
      }
    >
      <div className="mb-5 grid grid-cols-2 gap-4">
        <div>
          <p className="text-xs text-stone-500">Net collected</p>
          <p className="mt-1 text-lg font-semibold text-stone-900 tabular-nums">
            {activeRevenue
              ? formatCurrency(revenueTotal, activeRevenue.currency)
              : "—"}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Orders created</p>
          <p className="mt-1 text-lg font-semibold text-stone-900 tabular-nums">
            {orderTotal.toLocaleString("en-NP")}
          </p>
        </div>
      </div>

      {chartData.points.length === 0 ||
      !activeRevenue ? (
        <div className="flex h-56 items-center justify-center rounded-xl bg-stone-50 text-sm text-stone-500">
          No collected revenue data for this period.
        </div>
      ) : (
        <>
          <div className="w-full overflow-hidden">
            <svg
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              role="img"
              aria-label={`Net ${activeRevenue.currency} collected revenue trend`}
              className="h-auto w-full overflow-visible"
            >
              {[0, 1, 2, 3].map((line) => {
                const y =
                  PADDING +
                  (line / 3) * (HEIGHT - PADDING * 2);

                return (
                  <line
                    key={line}
                    x1={PADDING}
                    x2={WIDTH - PADDING}
                    y1={y}
                    y2={y}
                    stroke="#e7e5e4"
                    strokeDasharray="4 5"
                  />
                );
              })}

              <path
                d={chartData.path}
                fill="none"
                stroke="#926b35"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {chartData.points.map((point) => (
                <circle
                  key={point.date}
                  cx={point.x}
                  cy={point.y}
                  r="3"
                  fill="#926b35"
                />
              ))}
            </svg>
          </div>

          <div className="mt-3 flex justify-between gap-2 text-[11px] text-stone-400">
            <span>
              {formatShortDate(chartData.points[0].date)}
            </span>
            <span>
              {formatShortDate(
                chartData.points[chartData.points.length - 1].date,
              )}
            </span>
          </div>
        </>
      )}

      <p className="mt-4 border-t border-stone-100 pt-3 text-xs leading-5 text-stone-400">
        Revenue represents successful Stripe payments after refunds. COD
        payments are excluded.
      </p>
    </DashboardSection>
  );
}