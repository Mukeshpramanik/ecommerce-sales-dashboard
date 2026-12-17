import React from 'react'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts'
import { MapPin, Building2, Navigation, TrendingUp } from 'lucide-react'
import KPICard from '../components/KPICard'
import { RegionalBarChart } from '../components/charts/OverviewCharts'
import { ChartCard, CustomINRTooltip } from '../components/charts/ChartCard'
import { formatINR, formatINRCompact, formatNumber, formatPercent } from '../utils/formatters'

export default function RegionalAnalysisPage({ analytics, darkMode }) {
  const { regionalBreakdown, stateBreakdown, cityBreakdown } = analytics
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  const topRegion = regionalBreakdown[0]
  const topState = stateBreakdown[0]
  const topCity = cityBreakdown[0]

  return (
    <div className="space-y-6">
      {/* Regional KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Leading Region"
          value={topRegion ? `${topRegion.region} India` : '—'}
          subtitle={
            topRegion
              ? `${formatINRCompact(topRegion.revenue)} (${formatPercent(topRegion.sharePct, 1)})`
              : 'No data'
          }
          icon={Navigation}
          accentColor="teal"
        />
        <KPICard
          title="Top State"
          value={topState ? topState.state : '—'}
          subtitle={topState ? formatINRCompact(topState.revenue) : 'No data'}
          icon={MapPin}
          accentColor="indigo"
        />
        <KPICard
          title="Top City"
          value={topCity ? topCity.city : '—'}
          subtitle={topCity ? `${formatNumber(topCity.orders)} orders · ${formatINRCompact(topCity.revenue)}` : 'No data'}
          icon={Building2}
          accentColor="emerald"
        />
        <KPICard
          title="Active Cities Covered"
          value={formatNumber(cityBreakdown.length)}
          subtitle={`Across ${stateBreakdown.length} states/UTs`}
          icon={TrendingUp}
          accentColor="amber"
        />
      </div>

      {/* Regional & Top States Charts */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <RegionalBarChart data={regionalBreakdown} darkMode={darkMode} />

        <ChartCard
          title="Top 10 Indian States by Revenue"
          subtitle="State-wise net revenue contribution"
        >
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={stateBreakdown.slice(0, 10)}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} horizontal={false} />
                <XAxis
                  type="number"
                  tickFormatter={formatINRCompact}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="state"
                  width={110}
                  tick={{ fill: axisTick, fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomINRTooltip />} />
                <Bar dataKey="revenue" name="Revenue" fill="#0D9488" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Regional Summary Cards Table */}
      <ChartCard
        title="Macro-Region Scorecard"
        subtitle="Revenue, profit, AOV, and active buyers across all Indian zones"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2.5 pr-4">Region</th>
                <th className="py-2.5 px-4 text-right">Valid Orders</th>
                <th className="py-2.5 px-4 text-right">Customers</th>
                <th className="py-2.5 px-4 text-right">AOV</th>
                <th className="py-2.5 px-4 text-right">Revenue</th>
                <th className="py-2.5 px-4 text-right">Share</th>
                <th className="py-2.5 px-4 text-right">Profit</th>
                <th className="py-2.5 pl-4 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {regionalBreakdown.map((reg) => (
                <tr key={reg.region}>
                  <td className="py-2.5 pr-4 font-semibold text-slate-900 dark:text-white">
                    {reg.region} India
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">{formatNumber(reg.orders)}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums">
                    {formatNumber(reg.customers)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums">{formatINR(reg.aov)}</td>
                  <td className="py-2.5 px-4 text-right tabular-nums font-semibold">
                    {formatINR(reg.revenue)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums text-teal-600 dark:text-teal-400 font-semibold">
                    {formatPercent(reg.sharePct, 2)}
                  </td>
                  <td className="py-2.5 px-4 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatINR(reg.profit)}
                  </td>
                  <td className="py-2.5 pl-4 text-right tabular-nums">
                    {formatPercent(reg.marginPct, 2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </ChartCard>

      {/* City-Level Leaderboard */}
      <ChartCard
        title="City-Level Revenue & Profitability Leaderboard"
        subtitle="Granular metro & tier-2 city metrics"
      >
        <div className="max-h-96 overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th className="px-3 py-2.5">City</th>
                <th className="px-3 py-2.5">State</th>
                <th className="px-3 py-2.5">Region</th>
                <th className="px-3 py-2.5 text-right">Orders</th>
                <th className="px-3 py-2.5 text-right">AOV</th>
                <th className="px-3 py-2.5 text-right">Revenue</th>
                <th className="px-3 py-2.5 text-right">Profit</th>
                <th className="px-3 py-2.5 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {cityBreakdown.map((c) => (
                <tr key={`${c.city}-${c.state}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-semibold text-slate-900 dark:text-white">
                    {c.city}
                  </td>
                  <td className="px-3 py-2 text-slate-600 dark:text-slate-300">{c.state}</td>
                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{c.region}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(c.orders)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatINR(c.aov)}</td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">
                    {formatINR(c.revenue)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatINR(c.profit)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatPercent(c.marginPct, 2)}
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
