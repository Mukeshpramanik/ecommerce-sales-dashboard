import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { Users, Repeat, Crown, ShoppingCart } from 'lucide-react'
import KPICard from '../components/KPICard'
import { ChartCard, CustomINRTooltip } from '../components/charts/ChartCard'
import { PaymentDistributionChart } from '../components/charts/OverviewCharts'
import { formatINR, formatINRCompact, formatNumber, formatPercent } from '../utils/formatters'

export default function CustomerAnalysisPage({ analytics, darkMode }) {
  const { kpis, customerSegments, topCustomers, paymentBreakdown } = analytics
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  const vipSegment = customerSegments.find((s) => s.segment.startsWith('7+'))
  const avgClv =
    kpis.activeCustomers > 0 ? kpis.totalRevenue / kpis.activeCustomers : 0

  return (
    <div className="space-y-6">
      {/* Customer KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Active Customers"
          value={formatNumber(kpis.activeCustomers)}
          subtitle="Unique buyers with valid orders"
          icon={Users}
          accentColor="teal"
        />
        <KPICard
          title="Repeat Buyer Rate"
          value={formatPercent(kpis.repeatBuyerRate, 2)}
          subtitle="Customers with 2+ orders"
          icon={Repeat}
          accentColor="emerald"
        />
        <KPICard
          title="Avg Customer LTV"
          value={formatINR(avgClv)}
          subtitle={`${kpis.avgOrdersPerCustomer} orders / customer`}
          icon={ShoppingCart}
          accentColor="indigo"
        />
        <KPICard
          title="VIP Segment Revenue"
          value={vipSegment ? formatPercent(vipSegment.revenueSharePct, 1) : '0%'}
          subtitle={
            vipSegment
              ? `${formatNumber(vipSegment.customers)} VIPs (${formatINRCompact(vipSegment.revenue)})`
              : 'No VIP customers'
          }
          icon={Crown}
          accentColor="amber"
        />
      </div>

      {/* Segment Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <ChartCard
          title="Customer Frequency Segments"
          subtitle="Customer share vs Revenue contribution by purchase frequency"
        >
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={customerSegments} margin={{ top: 8, right: 12, left: 0, bottom: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
                <XAxis
                  dataKey="segment"
                  tick={{ fill: axisTick, fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${v}%`}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  width={44}
                />
                <Tooltip content={<CustomINRTooltip />} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar
                  dataKey="customerSharePct"
                  name="Customer Share %"
                  unit="%"
                  fill="#2563EB"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="revenueSharePct"
                  name="Revenue Share %"
                  unit="%"
                  fill="#0D9488"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <PaymentDistributionChart data={paymentBreakdown} darkMode={darkMode} />
      </div>

      {/* Segment Summary Table */}
      <ChartCard
        title="Cohort Value & Retention Matrix"
        subtitle="Customer Lifetime Value (CLV) across behavioral tiers"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4">Segment</th>
                <th className="py-2.5 px-4 text-right">Customers</th>
                <th className="py-2.5 px-4 text-right">Customer Share</th>
                <th className="py-2.5 px-4 text-right">Segment Revenue</th>
                <th className="py-2.5 px-4 text-right">Revenue Share</th>
                <th className="py-2.5 pl-4 text-right">Avg CLV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {customerSegments.map((seg) => (
                <tr key={seg.segment}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    {seg.segment}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    {formatNumber(seg.customers)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    {formatPercent(seg.customerSharePct, 2)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums font-semibold">
                    {formatINR(seg.revenue)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums font-semibold text-teal-600 dark:text-teal-400">
                    {formatPercent(seg.revenueSharePct, 2)}
                  </td>
                  <td className="py-2.5 pl-4 text-right tabular-nums font-semibold">
                    {formatINR(seg.avgClv)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* Top Customers Leaderboard */}
      <ChartCard
        title="Top 25 High-Value Customers"
        subtitle="Ranked by cumulative net revenue across valid orders"
      >
        <div className="max-h-96 overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th className="px-3 py-2.5">Customer ID</th>
                <th className="px-3 py-2.5">Location</th>
                <th className="px-3 py-2.5">Segment</th>
                <th className="px-3 py-2.5 text-right">Orders</th>
                <th className="px-3 py-2.5 text-right">Units</th>
                <th className="px-3 py-2.5 text-right">AOV</th>
                <th className="px-3 py-2.5 text-right">Lifetime Revenue</th>
                <th className="px-3 py-2.5 text-right">Last Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {topCustomers.slice(0, 25).map((c) => (
                <tr key={c.customerId} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-mono font-semibold text-navy-900 dark:text-teal-300">
                    {c.customerId}
                  </td>
                  <td className="px-3 py-2 text-slate-600 dark:text-slate-300">
                    {c.city}, {c.state}
                  </td>
                  <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{c.segment}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{c.orders}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{c.units}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatINR(c.aov)}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">
                    {formatINR(c.revenue)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {c.lastOrderDate}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>
    </div>
  )
}
