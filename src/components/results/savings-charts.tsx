"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CostReportResult } from "@/types/workload";
import { formatCompactCurrency } from "@/lib/utils";

const PIE_COLORS = ["#102a43", "#199473", "#3ebd93", "#486581", "#65d6ad", "#829ab1"];

export function SavingsCharts({ report }: { report: CostReportResult }) {
  const leverData = [
    {
      name: "Downgrade",
      savings: Number(report.leverTotals.model_downgrade.toFixed(2)),
    },
    {
      name: "Caching",
      savings: Number(report.leverTotals.prompt_caching.toFixed(2)),
    },
    {
      name: "Batch",
      savings: Number(report.leverTotals.batch_pricing.toFixed(2)),
    },
    {
      name: "Routing",
      savings: Number(report.leverTotals.intelligent_routing.toFixed(2)),
    },
    {
      name: "Committed*",
      savings: Number(report.leverTotals.committed_capacity.toFixed(2)),
    },
  ];

  const comparisonData = [
    {
      name: "Current",
      cost: Number(report.totalCurrentMonthlyCost.toFixed(2)),
      fill: "#334e68",
    },
    {
      name: "Optimized (List)",
      cost: Number(report.totalOptimizedMonthlyCost.toFixed(2)),
      fill: "#199473",
    },
    {
      name: "With Meterline*",
      cost: Number(report.totalOptimizedWithCommittedCost.toFixed(2)),
      fill: "#102a43",
    },
  ];

  const workloadDistData = report.workloads
    .filter((w) => w.currentMonthlyCost > 0)
    .map((w) => ({
      name: w.workloadName,
      value: Number(w.currentMonthlyCost.toFixed(2)),
    }));

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      {/* Chart 1: Savings by Lever */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-navy-900">
            Savings by Optimization Lever ($/mo)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="h-60 w-full"
            role="img"
            aria-label={`Bar chart of monthly savings by optimization lever: Downgrade ${formatCompactCurrency(
              report.leverTotals.model_downgrade
            )}, Caching ${formatCompactCurrency(
              report.leverTotals.prompt_caching
            )}, Batch ${formatCompactCurrency(
              report.leverTotals.batch_pricing
            )}, Routing ${formatCompactCurrency(
              report.leverTotals.intelligent_routing
            )}, Committed ${formatCompactCurrency(
              report.leverTotals.committed_capacity
            )}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={leverData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d9e2ec" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#486581" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#486581" }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [formatCompactCurrency(value), "Monthly Savings"]}
                  contentStyle={{
                    borderRadius: "8px",
                    borderColor: "#d9e2ec",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="savings" fill="#199473" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-navy-400">
            *Committed capacity assumes 20% Meterline discount on remaining spend.
          </p>
        </CardContent>
      </Card>

      {/* Chart 2: Current vs Optimized */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-navy-900">
            Current vs. Optimized Spend ($/mo)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            className="h-60 w-full"
            role="img"
            aria-label={`Bar chart comparing current monthly spend ${formatCompactCurrency(
              report.totalCurrentMonthlyCost
            )} against optimized spend ${formatCompactCurrency(
              report.totalOptimizedMonthlyCost
            )}`}
          >
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={comparisonData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#d9e2ec" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#486581" }} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#486581" }}
                  tickFormatter={(v) => `$${v}`}
                />
                <Tooltip
                  formatter={(value: number) => [formatCompactCurrency(value), "Monthly Spend"]}
                  contentStyle={{
                    borderRadius: "8px",
                    borderColor: "#d9e2ec",
                    fontSize: "12px",
                  }}
                />
                <Bar dataKey="cost" radius={[6, 6, 0, 0]}>
                  {comparisonData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="mt-2 text-[11px] text-navy-400">
            Sequential levers guarantee zero overlap between optimizations.
          </p>
        </CardContent>
      </Card>

      {/* Chart 3: Cost Distribution by Workload */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-semibold text-navy-900">
            Current Spend by Workload
          </CardTitle>
        </CardHeader>
        <CardContent>
          {workloadDistData.length > 0 ? (
            <div
              className="h-60 w-full"
              role="img"
              aria-label="Pie chart showing current monthly cost distribution across workloads"
            >
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={workloadDistData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={78}
                    paddingAngle={2}
                  >
                    {workloadDistData.map((entry, idx) => (
                      <Cell
                        key={entry.name}
                        fill={PIE_COLORS[idx % PIE_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: number) => [formatCompactCurrency(value), "Current Spend"]}
                    contentStyle={{
                      borderRadius: "8px",
                      borderColor: "#d9e2ec",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="flex h-60 items-center justify-center text-xs text-navy-400">
              No non-zero workload spend to display.
            </div>
          )}
          <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
            {workloadDistData.map((w, idx) => (
              <span
                key={w.name}
                className="inline-flex items-center gap-1.5 text-[11px] text-navy-600"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: PIE_COLORS[idx % PIE_COLORS.length] }}
                />
                {w.name}
              </span>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
