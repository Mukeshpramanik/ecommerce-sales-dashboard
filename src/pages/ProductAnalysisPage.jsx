import React, { useState } from 'react'
import { Package, Layers, Award, Percent } from 'lucide-react'
import KPICard from '../components/KPICard'
import {
  CategoryDonutChart,
  TopProductsBarChart,
  RevenueVsProfitChart,
} from '../components/charts/OverviewCharts'
import { ChartCard } from '../components/charts/ChartCard'
import { formatINR, formatINRCompact, formatNumber, formatPercent } from '../utils/formatters'

export default function ProductAnalysisPage({ analytics, darkMode }) {
  const { categoryBreakdown, subcategoryBreakdown, productBreakdown } = analytics
  const [sortBy, setSortBy] = useState('revenue')

  const topProduct = productBreakdown[0]
  const highestMarginCat = [...categoryBreakdown].sort((a, b) => b.marginPct - a.marginPct)[0]
  const sortedProducts = [...productBreakdown].sort((a, b) => b[sortBy] - a[sortBy])

  return (
    <div className="space-y-6">
      {/* Product KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KPICard
          title="Active SKUs Sold"
          value={formatNumber(productBreakdown.length)}
          subtitle={`Across ${categoryBreakdown.length} categories`}
          icon={Package}
          accentColor="teal"
        />
        <KPICard
          title="Top Revenue SKU"
          value={topProduct ? formatINRCompact(topProduct.revenue) : '—'}
          subtitle={topProduct ? topProduct.productName : 'No data'}
          icon={Award}
          accentColor="indigo"
        />
        <KPICard
          title="Highest Margin Category"
          value={highestMarginCat ? formatPercent(highestMarginCat.marginPct, 2) : '—'}
          subtitle={highestMarginCat ? highestMarginCat.category : 'No data'}
          icon={Percent}
          accentColor="emerald"
        />
        <KPICard
          title="Subcategories"
          value={formatNumber(subcategoryBreakdown.length)}
          subtitle="Granular product lines"
          icon={Layers}
          accentColor="amber"
        />
      </div>

      {/* Category & Revenue vs Profit */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <CategoryDonutChart data={categoryBreakdown} />
        <RevenueVsProfitChart data={categoryBreakdown} darkMode={darkMode} />
      </div>

      {/* Top 10 Products & Subcategory Table */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <TopProductsBarChart data={productBreakdown} darkMode={darkMode} limit={10} />

        <ChartCard
          title="Subcategory Profitability"
          subtitle="Revenue, profit & gross margin by subcategory"
        >
          <div className="max-h-80 overflow-y-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead className="sticky top-0 bg-white dark:bg-slate-900">
                <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-2 pr-3">Subcategory</th>
                  <th className="py-2 px-3">Category</th>
                  <th className="py-2 px-3 text-right">Units</th>
                  <th className="py-2 px-3 text-right">Revenue</th>
                  <th className="py-2 pl-3 text-right">Margin</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {subcategoryBreakdown.map((sub) => (
                  <tr key={`${sub.category}-${sub.subcategory}`}>
                    <td className="py-2 pr-3 font-medium text-slate-800 dark:text-slate-100">
                      {sub.subcategory}
                    </td>
                    <td className="py-2 px-3 text-slate-500 dark:text-slate-400">{sub.category}</td>
                    <td className="py-2 px-3 text-right tabular-nums">{formatNumber(sub.units)}</td>
                    <td className="py-2 px-3 text-right tabular-nums font-semibold">
                      {formatINRCompact(sub.revenue)}
                    </td>
                    <td className="py-2 pl-3 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                      {formatPercent(sub.marginPct, 1)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>

      {/* Full SKU Performance Table */}
      <ChartCard
        title="Full SKU Performance Matrix"
        subtitle="All products ranked dynamically by selected metric"
        action={
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products by"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="revenue">Sort by Revenue</option>
            <option value="profit">Sort by Profit</option>
            <option value="units">Sort by Units Sold</option>
            <option value="marginPct">Sort by Margin %</option>
          </select>
        }
      >
        <div className="max-h-96 overflow-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 dark:bg-slate-800">
              <tr className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-700 dark:text-slate-400">
                <th className="px-3 py-2.5">Product Name</th>
                <th className="px-3 py-2.5">Category</th>
                <th className="px-3 py-2.5 text-right">Orders</th>
                <th className="px-3 py-2.5 text-right">Units</th>
                <th className="px-3 py-2.5 text-right">Avg Disc.</th>
                <th className="px-3 py-2.5 text-right">Revenue</th>
                <th className="px-3 py-2.5 text-right">Profit</th>
                <th className="px-3 py-2.5 text-right">Margin %</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {sortedProducts.map((p) => (
                <tr key={p.productName} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-3 py-2 font-medium text-slate-900 dark:text-white">
                    {p.productName}
                  </td>
                  <td className="px-3 py-2 text-slate-500 dark:text-slate-400">{p.category}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(p.orders)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{formatNumber(p.units)}</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {formatPercent(p.avgDiscountPct, 1)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">
                    {formatINR(p.revenue)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                    {formatINR(p.profit)}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums font-semibold">
                    {formatPercent(p.marginPct, 2)}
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
