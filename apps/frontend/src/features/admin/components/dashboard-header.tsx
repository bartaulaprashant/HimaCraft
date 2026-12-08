import type { DashboardPeriod } from "../types/admin.types";

interface DashboardHeaderProps {
  period: DashboardPeriod;
  onPeriodChange: (period: DashboardPeriod) => void;
}

const periods: { label: string; value: DashboardPeriod }[] = [
  { label: "Last 7 days", value: "7d" },
  { label: "Last 30 days", value: "30d" },
  { label: "Last 90 days", value: "90d" },
];

export function DashboardHeader({
  period,
  onPeriodChange,
}: DashboardHeaderProps) {
  return (
    <header className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-700">
          Store performance
        </p>

        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-stone-900 sm:text-3xl">
          Dashboard
        </h1>

        <p className="mt-2 text-sm text-stone-500">
          Monitor sales, orders, customers, and inventory.
        </p>
      </div>

      <div className="w-full sm:w-auto">
        <label
          htmlFor="dashboard-period"
          className="mb-2 block text-xs font-semibold text-stone-500"
        >
          Reporting period
        </label>

        <select
          id="dashboard-period"
          value={period}
          onChange={(event) =>
            onPeriodChange(event.target.value as DashboardPeriod)
          }
          className="w-full rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 shadow-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-100 sm:w-48"
        >
          {periods.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </header>
  );
}