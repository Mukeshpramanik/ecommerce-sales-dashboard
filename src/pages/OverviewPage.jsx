import React from 'react'
import {
  IndianRupee,
  TrendingUp,
  ShoppingBag,
  Receipt,
  Users,
  Percent,
  Activity,
} from 'lucide-react'
import KPICard from '../components/KPICard'
import BusinessInsights from '../components/BusinessInsights'
import TransactionTable from '../components/TransactionTable'
import {
  MonthlyRevenueAreaChart,
  CategoryDonutChart,
  RegionalBarChart,
  TopProductsBarChart,
  PaymentDistributionChart,
  RevenueVsProfitChart,
} from '../components/charts/OverviewCharts'
import { formatINR, formatINRCompact, formatNumber, formatPercent } from '../utils/formatters'

export default function OverviewPage({ analytics, filteredRows, darkMode, onExportCSV }) {
  const { kpis } = analytics

  return (
    <div className="space-y-6">
      {/* 7 Executive KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 min-[1380px]:grid-cols-7">
        <KPICard
          title="Total Revenue"
          value={formatINRCompact(kpis.totalRevenue)}
          titleTooltip={formatINR(kpis.totalRevenue, true)}
          subtitle={`Exact: ${formatINR(kpis.totalRevenue)}`}
          icon={IndianRupee}
          accentColor="teal"
          trendValue={kpis.latestYoY}
          trendLabel={kpis.latestYoY !== null ? 'YoY (2025 vs 2024)' : 'Valid orders'}
        />

        <KPICard
          title="Total Profit"
          value={formatINRCompact(kpis.totalProfit)}
          titleTooltip={formatINR(kpis.totalProfit, true)}
          subtitle={`COGS: ${formatINRCompact(kpis.totalCost)}`}
          icon={TrendingUp}
          accentColor="emerald"
        />

        <KPICard
          title="Total Orders"
          value={formatNumber(kpis.validOrders)}
          subtitle={`${formatNumber(kpis.totalPlacedOrders)} placed · ${formatPercent(
            kpis.cancellationRate + kpis.returnRate,
            1
          )} cancel/ret`}
          icon={ShoppingBag}
          accentColor="navy"
        />

        <KPICard
          title="Avg Order Value"
          value={formatINR(kpis.aov)}
          subtitle={`${formatNumber(kpis.validUnits)} total units`}
          icon={Receipt}
          accentColor="indigo"
        />

        <KPICard
          title="Total Customers"
          value={formatNumber(kpis.activeCustomers)}
          subtitle={`${formatPercent(kpis.repeatBuyerRate, 1)} repeat buyers`}
          icon={Users}
          accentColor="teal"
        />

        <KPICard
          title="Profit Margin"
          value={formatPercent(kpis.profitMargin, 2)}
          subtitle="Net profit / revenue"
          icon={Percent}
          accentColor="amber"
        />

        <KPICard
          title="Monthly Growth"
          value={`${kpis.monthlyGrowth >= 0 ? '+' : ''}${formatPercent(kpis.monthlyGrowth, 2)}`}
          trendValue={kpis.monthlyGrowth}
          trendLabel={kpis.monthlyGrowthLabel}
          icon={Activity}
          accentColor={kpis.monthlyGrowth >= 0 ? 'emerald' : 'rose'}
        />
      </div>

      {/* Primary Charts Row */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        <div className="min-w-0 xl:col-span-2">
          <MonthlyRevenueAreaChart data={analytics.monthlyTrends} darkMode={darkMode} />
        </div>
        <div className="min-w-0">
          <CategoryDonutChart data={analytics.categoryBreakdown} />
        </div>
      </div>

      {/* Dynamic Business Insights & Recommendations */}
      <BusinessInsights analytics={analytics} />

      {/* Secondary Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <RegionalBarChart data={analytics.regionalBreakdown} darkMode={darkMode} />
        <RevenueVsProfitChart data={analytics.categoryBreakdown} darkMode={darkMode} />
      </div>

      {/* Products & Payment Methods */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <TopProductsBarChart data={analytics.productBreakdown} darkMode={darkMode} limit={10} />
        <PaymentDistributionChart data={analytics.paymentBreakdown} darkMode={darkMode} />
      </div>

      {/* Interactive Transaction Table */}
      <TransactionTable rows={filteredRows} onExportCSV={onExportCSV} />
    </div>
  )
}
