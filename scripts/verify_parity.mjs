/**
 * Verifies 100% numeric parity between SQLite (sqlSummary.json / sqlite3 queries)
 * and the frontend analytics engine (src/utils/analytics.js) over public/data/transactions.json.
 */

import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { filterTransactions, computeDashboardAnalytics } from '../src/utils/analytics.js'

const ROOT = process.cwd()
const txPath = path.join(ROOT, 'public', 'data', 'transactions.json')
const dbPath = path.join(ROOT, 'data', 'ecommerce_sales.db')
const sqlSummaryPath = path.join(ROOT, 'src', 'data', 'sqlSummary.json')

const transactions = JSON.parse(fs.readFileSync(txPath, 'utf-8'))
const sqlSummary = JSON.parse(fs.readFileSync(sqlSummaryPath, 'utf-8'))

const fullAnalytics = computeDashboardAnalytics(transactions)
const { kpis } = fullAnalytics

function assertClose(label, actual, expected, tolerance = 0.02) {
  const diff = Math.abs(actual - expected)
  if (diff > tolerance) {
    throw new Error(`Mismatch for ${label}: JS=${actual} vs SQL=${expected} (diff=${diff})`)
  }
  console.log(`PASS  ${label}: ${actual} == ${expected}`)
}

assertClose('Total Rows', transactions.length, sqlSummary.total_rows, 0)
assertClose('Total Placed Orders', kpis.totalPlacedOrders, sqlSummary.total_placed_orders, 0)
assertClose('Valid Orders', kpis.validOrders, sqlSummary.valid_orders, 0)
assertClose('Active Customers', kpis.activeCustomers, sqlSummary.active_customers, 0)
assertClose('Total Revenue (INR)', kpis.totalRevenue, sqlSummary.total_revenue, 0.05)
assertClose('Total Profit (INR)', kpis.totalProfit, sqlSummary.total_profit, 0.05)
assertClose('Average Order Value (INR)', kpis.aov, sqlSummary.aov, 0.02)
assertClose('Profit Margin (%)', kpis.profitMargin, sqlSummary.profit_margin_pct, 0.01)
assertClose('Cancellation Rate (%)', kpis.cancellationRate, sqlSummary.cancellation_rate_pct, 0.01)
assertClose('Return Rate (%)', kpis.returnRate, sqlSummary.return_rate_pct, 0.01)

// Cross-check filtered subset (2025 + West Region) directly against live sqlite3 query
const sqlFilteredRaw = execFileSync(
  'sqlite3',
  [
    dbPath,
    '-json',
    `SELECT
      COUNT(DISTINCT CASE WHEN order_status NOT IN ('Cancelled','Returned') THEN order_id END) AS valid_orders,
      ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled','Returned') THEN revenue ELSE 0 END), 2) AS total_revenue,
      ROUND(SUM(CASE WHEN order_status NOT IN ('Cancelled','Returned') THEN profit ELSE 0 END), 2) AS total_profit
    FROM transactions
    WHERE strftime('%Y', order_date) = '2025' AND region = 'West';`,
  ],
  { encoding: 'utf-8' }
)
const sqlFiltered = JSON.parse(sqlFilteredRaw)[0]
const jsFiltered = computeDashboardAnalytics(
  filterTransactions(transactions, { year: '2025', region: 'West' })
)

assertClose('Filtered (2025 + West) Valid Orders', jsFiltered.kpis.validOrders, sqlFiltered.valid_orders, 0)
assertClose('Filtered (2025 + West) Revenue', jsFiltered.kpis.totalRevenue, sqlFiltered.total_revenue, 0.05)
assertClose('Filtered (2025 + West) Profit', jsFiltered.kpis.totalProfit, sqlFiltered.total_profit, 0.05)

// Cross-check YoY Growth against SQL
const sqlYoYRaw = execFileSync(
  'sqlite3',
  [
    dbPath,
    '-json',
    `WITH y AS (
      SELECT strftime('%Y', order_date) AS yr, SUM(revenue) AS rev
      FROM transactions WHERE order_status NOT IN ('Cancelled','Returned') GROUP BY yr
    )
    SELECT ROUND((MAX(CASE WHEN yr='2025' THEN rev END) - MAX(CASE WHEN yr='2024' THEN rev END)) * 100.0 / MAX(CASE WHEN yr='2024' THEN rev END), 2) AS yoy
    FROM y;`,
  ],
  { encoding: 'utf-8' }
)
const sqlYoY = JSON.parse(sqlYoYRaw)[0].yoy
assertClose('YoY Revenue Growth (%)', kpis.latestYoY, sqlYoY, 0.01)

console.log('\nAll JS analytics engine calculations match SQLite 100%!')
