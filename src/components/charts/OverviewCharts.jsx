import React, { useState } from 'react'
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { ChartCard, CustomINRTooltip, CHART_PALETTE } from './ChartCard'
import { formatINRCompact, formatMonthLabel, formatNumber, formatPercent } from '../../utils/formatters'

export function MonthlyRevenueAreaChart({ data, darkMode }) {
  const [metric, setMetric] = useState('both')
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  return (
    <ChartCard
      title="Monthly Revenue & Profit Trend"
      subtitle="Valid orders only (excluding Cancelled & Returned)"
      action={
        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 text-[11px] font-medium dark:border-slate-700 dark:bg-slate-800">
          {[
            { id: 'both', label: 'Both' },
            { id: 'revenue', label: 'Revenue' },
            { id: 'profit', label: 'Profit' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMetric(opt.id)}
              className={`rounded-md px-2.5 py-1 transition-colors ${
                metric === opt.id
                  ? 'bg-white text-teal-700 shadow-sm dark:bg-slate-700 dark:text-teal-300'
                  : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0D9488" stopOpacity={0.32} />
                <stop offset="95%" stopColor="#0D9488" stopOpacity={0.02} />
              </linearGradient>
              <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.28} />
                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="yearMonth"
              tickFormatter={formatMonthLabel}
              tick={{ fill: axisTick, fontSize: 11 }}
              minTickGap={24}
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
              content={<CustomINRTooltip labelFormatter={formatMonthLabel} />}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            {(metric === 'both' || metric === 'revenue') && (
              <Area
                type="monotone"
                dataKey="revenue"
                name="Revenue"
                stroke="#0D9488"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#revGrad)"
              />
            )}
            {(metric === 'both' || metric === 'profit') && (
              <Area
                type="monotone"
                dataKey="profit"
                name="Profit"
                stroke="#6366F1"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#profGrad)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function CategoryDonutChart({ data }) {
  return (
    <ChartCard
      title="Sales by Category"
      subtitle="Revenue share across product verticals"
    >
      <div className="flex flex-col gap-4">
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey="revenue"
                nameKey="category"
                cx="50%"
                cy="50%"
                innerRadius={48}
                outerRadius={78}
                paddingAngle={3}
              >
                {data.map((entry, idx) => (
                  <Cell
                    key={entry.category}
                    fill={CHART_PALETTE[idx % CHART_PALETTE.length]}
                    stroke="transparent"
                  />
                ))}
              </Pie>
              <Tooltip content={<CustomINRTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="space-y-2">
          {data.map((item, idx) => (
            <div key={item.category} className="flex items-center justify-between gap-2 text-xs">
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: CHART_PALETTE[idx % CHART_PALETTE.length] }}
                />
                <span className="truncate font-medium text-slate-700 dark:text-slate-200">
                  {item.category}
                </span>
              </div>
              <div className="shrink-0 text-right tabular-nums">
                <span className="font-semibold text-slate-900 dark:text-white">
                  {formatINRCompact(item.revenue)}
                </span>
                <span className="ml-1.5 text-[11px] text-slate-400">
                  ({formatPercent(item.sharePct, 1)})
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </ChartCard>
  )
}

export function RegionalBarChart({ data, darkMode }) {
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  return (
    <ChartCard
      title="Regional Sales Performance"
      subtitle="Revenue & Profit across Indian macro-regions"
    >
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="region"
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
            <Tooltip content={<CustomINRTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="revenue" name="Revenue" fill="#0D9488" radius={[6, 6, 0, 0]} />
            <Bar dataKey="profit" name="Profit" fill="#2563EB" radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function TopProductsBarChart({ data, darkMode, limit = 10 }) {
  const top = data.slice(0, limit).map((item) => ({
    ...item,
    shortName:
      item.productName.length > 26
        ? `${item.productName.slice(0, 24)}…`
        : item.productName,
  }))
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  return (
    <ChartCard
      title={`Top ${limit} Selling Products`}
      subtitle="Ranked by net revenue (INR)"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={top}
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
              dataKey="shortName"
              width={136}
              tick={{ fill: axisTick, fontSize: 10.5 }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomINRTooltip />} />
            <Bar dataKey="revenue" name="Revenue" fill="#0D9488" radius={[0, 6, 6, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function PaymentDistributionChart({ data, darkMode }) {
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  return (
    <ChartCard
      title="Payment Method Distribution"
      subtitle="Order share & COD vs Digital rail behavior"
    >
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 10 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="paymentMethod"
              tick={{ fill: axisTick, fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-15}
              textAnchor="end"
              height={48}
            />
            <YAxis
              yAxisId="left"
              tickFormatter={formatNumber}
              tick={{ fill: axisTick, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={48}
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
              dataKey="orders"
              name="Valid Orders"
              unit="count"
              fill="#0D9488"
              radius={[6, 6, 0, 0]}
            />
            <Bar
              yAxisId="right"
              dataKey="cancellationRatePct"
              name="Cancel Rate %"
              unit="%"
              fill="#F59E0B"
              radius={[6, 6, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}

export function RevenueVsProfitChart({ data, darkMode }) {
  const gridStroke = darkMode ? '#1E293B' : '#E2E8F0'
  const axisTick = darkMode ? '#94A3B8' : '#64748B'

  return (
    <ChartCard
      title="Revenue vs Profit & Margin % by Category"
      subtitle="Comparing top-line volume against gross margin efficiency"
    >
      <div className="h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data} margin={{ top: 8, right: 16, left: 4, bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" stroke={gridStroke} vertical={false} />
            <XAxis
              dataKey="category"
              tick={{ fill: axisTick, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              interval={0}
              angle={-10}
              textAnchor="end"
              height={44}
            />
            <YAxis
              yAxisId="left"
              tickFormatter={formatINRCompact}
              tick={{ fill: axisTick, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={74}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              tickFormatter={(v) => `${v}%`}
              tick={{ fill: axisTick, fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              width={44}
            />
            <Tooltip content={<CustomINRTooltip />} />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar yAxisId="left" dataKey="revenue" name="Revenue" fill="#0D9488" radius={[6, 6, 0, 0]} />
            <Bar yAxisId="left" dataKey="profit" name="Profit" fill="#6366F1" radius={[6, 6, 0, 0]} />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="marginPct"
              name="Profit Margin %"
              unit="%"
              stroke="#F59E0B"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#F59E0B' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </ChartCard>
  )
}
