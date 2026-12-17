import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from 'recharts'
import { TrendingUp, Percent, AlertTriangle, CheckCircle2 } from 'lucide-react'
import KPICard from '../components/KPICard'
import { ChartCard, CustomINRTooltip } from '../components/charts/ChartCard'
import { MonthlyRevenueAreaChart } from '../components/charts/OverviewCharts'
import {
  formatINRCompact,
  formatINR,
  formatMonthLabel,
  formatShortMonth,
  formatNumber,
  formatPercent,
} from '../utils/formatters'

export default function SalesAnalyticsPage({ analytics, darkMode }) {
  const { kpis, monthlyTrends, monthOverlay, discountBands, orderStatusBreakdown, yearlyComparison } =
    analytics

  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  const rev2024 = yearlyComparison.find((y) => y.year === '2024')?.revenue || 0
  const rev2025 = yearlyComparison.find((y) => y.year === '2025')?.revenue || 0

  return (
    <div className="space-y-6">
      {/* Sales KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="YoY Revenue Growth"
          value={
            kpis.latestYoY !== null
              ? `${kpis.latestYoY >= 0 ? '+' : ''}${formatPercent(kpis.latestYoY, 2)}`
              : 'N/A'
          }
          trendValue={kpis.latestYoY}
          trendLabel={
            rev2024 > 0 && rev2025 > 0
              ? `${formatINRCompact(rev2025)} vs ${formatINRCompact(rev2024)}`
              : 'Select both years for YoY'
          }
          icon={TrendingUp}
          accentColor="teal"
        />
        <KPICard
          title="Latest MoM Growth"
          value={`${kpis.monthlyGrowth >= 0 ? '+' : ''}${formatPercent(kpis.monthlyGrowth, 2)}`}
          trendValue={kpis.monthlyGrowth}
          trendLabel={kpis.monthlyGrowthLabel}
          icon={Percent}
          accentColor={kpis.monthlyGrowth >= 0 ? 'emerald' : 'rose'}
        />
        <KPICard
          title="Cancellation Rate"
          value={formatPercent(kpis.cancellationRate, 2)}
          subtitle={`${formatNumber(
            orderStatusBreakdown.find((s) => s.status === 'Cancelled')?.orders || 0
          )} cancelled orders`}
          icon={AlertTriangle}
          accentColor="rose"
        />
        <KPICard
          title="Return Rate"
          value={formatPercent(kpis.returnRate, 2)}
          subtitle={`${formatNumber(
            orderStatusBreakdown.find((s) => s.status === 'Returned')?.orders || 0
          )} returned orders`}
          icon={CheckCircle2}
          accentColor="amber"
        />
      </div>

      {/* Revenue Area + YoY Comparison */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <MonthlyRevenueAreaChart data={monthlyTrends} darkMode={darkMode} />

        <ChartCard
          title="Year-over-Year Monthly Revenue (2024 vs 2025)"
          subtitle="Side-by-side seasonality showing festive October peak"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthOverlay} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="month"
                  tickFormatter={formatShortMonth}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={formatINRCompact}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={74}
                />
                <Tooltip
                  content={<CustomINRTooltip labelFormatter={(m) => formatShortMonth(m)} />}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line
                  type="monotone"
                  dataKey="rev2024"
                  name="2024 Revenue"
                  stroke="#94A3B8"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
                <Line
                  type="monotone"
                  dataKey="rev2025"
                  name="2025 Revenue"
                  stroke="#0D9488"
                  strokeWidth={2.5}
                  dot={{ r: 3.5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* MoM Growth Bar + Discount Impact */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard
          title="Month-over-Month Growth Rate (%)"
          subtitle="Sequential percentage revenue change per month"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyTrends.filter((m) => m.momGrowth !== null)}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="yearMonth"
                  tickFormatter={formatMonthLabel}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  minTickGap={20}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={46}
                />
                <Tooltip content={<CustomINRTooltip labelFormatter={formatMonthLabel} />} />
                <Bar dataKey="momGrowth" name="MoM Growth %" unit="%" radius={[4, 4, 0, 0]}>
                  {monthlyTrends
                    .filter((m) => m.momGrowth !== null)
                    .map((entry) => (
                      <Cell
                        key={entry.yearMonth}
                        fill={entry.momGrowth >= 0 ? '#0D9488' : '#F43F5E'}
                      />
                    ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard
          title="Discount Band Impact on Revenue & Margin"
          subtitle="How promotional discounting affects profitability"
        >
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={discountBands} margin={{ top: 8, right: 14, left: 4, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="band"
                  tick={{ fill: axisTick, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  yAxisId="left"
                  tickFormatter={formatINRCompact}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={62}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={42}
                />
                <Tooltip content={<CustomINRTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  yAxisId="left"
                  dataKey="revenue"
                  name="Revenue"
                  fill="#0D9488"
                  radius={[6, 6, 0, 0]}
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="marginPct"
                  name="Profit Margin %"
                  unit="%"
                  stroke="#F59E0B"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Order Fulfillment Funnel Table */}
      <ChartCard
        title="Order Fulfillment & Cancellation Breakdown"
        subtitle="Distinct Order ID distribution across all placed orders"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4">Order Status</th>
                <th className="py-2.5 px-4 text-right">Distinct Orders</th>
                <th className="py-2.5 px-4 text-right">Share of Placed</th>
                <th className="py-2.5 pl-4">Revenue Recognition</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {orderStatusBreakdown.map((item) => {
                const included = item.status !== 'Cancelled' && item.status !== 'Returned'
                return (
                  <tr key={item.status}>
                    <td className="py-2.5 pr-4 font-semibold text-slate-800 dark:text-slate-100">
                      {item.status}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums font-medium">
                      {formatNumber(item.orders)}
                    </td>
                    <td className="py-2.5 px-4 text-right tabular-nums">
                      {formatPercent(item.sharePct, 2)}
                    </td>
                    <td className="py-2.5 pl-4">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                          included
                            ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300'
                            : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300'
                        }`}
                      >
                        {included ? 'Included in Revenue' : 'Excluded from Revenue'}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  )
}
