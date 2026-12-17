import React, { useEffect, useMemo, useState } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import FilterBar from './components/FilterBar'
import OverviewPage from './pages/OverviewPage'
import SalesAnalyticsPage from './pages/SalesAnalyticsPage'
import ProductAnalysisPage from './pages/ProductAnalysisPage'
import CustomerAnalysisPage from './pages/CustomerAnalysisPage'
import RegionalAnalysisPage from './pages/RegionalAnalysisPage'
import { filterTransactions, computeDashboardAnalytics } from './utils/analytics'
import { exportTransactionsToCSV } from './utils/formatters'

const INITIAL_FILTERS = {
  year: 'all',
  startDate: '',
  endDate: '',
  region: 'all',
  category: 'all',
  search: '',
}

export default function App() {
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activePage, setActivePage] = useState('overview')
  const [filters, setFilters] = useState(INITIAL_FILTERS)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark'
    }
    return false
  })

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) {
      root.classList.add('dark')
      localStorage.setItem('theme', 'dark')
    } else {
      root.classList.remove('dark')
      localStorage.setItem('theme', 'light')
    }
  }, [darkMode])

  useEffect(() => {
    let cancelled = false
    async function loadDataset() {
      try {
        const res = await fetch('/data/transactions.json')
        if (!res.ok) {
          throw new Error(`Failed to fetch dataset (${res.status})`)
        }
        const data = await res.json()
        if (!cancelled) {
          setTransactions(data)
          setLoading(false)
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to load dataset')
          setLoading(false)
        }
      }
    }
    loadDataset()
    return () => {
      cancelled = true
    }
  }, [])

  const { regions, categories, minDate, maxDate } = useMemo(() => {
    const regSet = new Set()
    const catSet = new Set()
    let min = '9999-12-31'
    let max = '0000-01-01'
    for (const r of transactions) {
      regSet.add(r.reg)
      catSet.add(r.cat)
      if (r.dt < min) min = r.dt
      if (r.dt > max) max = r.dt
    }
    return {
      regions: Array.from(regSet).sort(),
      categories: Array.from(catSet).sort(),
      minDate: transactions.length ? min : '2024-01-01',
      maxDate: transactions.length ? max : '2025-12-31',
    }
  }, [transactions])

  const filteredRows = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  )

  const analytics = useMemo(
    () => computeDashboardAnalytics(filteredRows),
    [filteredRows]
  )

  const hasActiveFilters = useMemo(
    () =>
      filters.year !== 'all' ||
      filters.startDate !== '' ||
      filters.endDate !== '' ||
      filters.region !== 'all' ||
      filters.category !== 'all' ||
      filters.search.trim() !== '',
    [filters]
  )

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }))
  }

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS)
  }

  const handleExportCSV = () => {
    exportTransactionsToCSV(
      filteredRows,
      `indian_ecommerce_sales_${filters.year}_${filters.region}.csv`
    )
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-teal-500 border-t-transparent" />
          <p className="mt-3 text-sm font-medium text-slate-600 dark:text-slate-300">
            Loading 12,293 Indian e-commerce transactions...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 p-6 dark:bg-slate-950">
        <div className="max-w-md rounded-xl border border-rose-200 bg-white p-6 text-center shadow-sm dark:border-rose-900 dark:bg-slate-900">
          <h2 className="text-base font-bold text-rose-600 dark:text-rose-400">
            Dataset Load Error
          </h2>
          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <Sidebar
        activePage={activePage}
        onSelectPage={setActivePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        totalRows={transactions.length}
        validOrders={analytics.kpis.validOrders}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Header
          activePage={activePage}
          darkMode={darkMode}
          onToggleDarkMode={() => setDarkMode((d) => !d)}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onExportCSV={handleExportCSV}
          filteredCount={filteredRows.length}
        />

        <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-6 px-4 py-6 sm:px-6 lg:px-8">
          <FilterBar
            filters={filters}
            onChange={handleFilterChange}
            onReset={handleResetFilters}
            regions={regions}
            categories={categories}
            minDate={minDate}
            maxDate={maxDate}
            hasActiveFilters={hasActiveFilters}
          />

          {activePage === 'overview' && (
            <OverviewPage
              analytics={analytics}
              filteredRows={filteredRows}
              darkMode={darkMode}
              onExportCSV={handleExportCSV}
            />
          )}
          {activePage === 'sales' && (
            <SalesAnalyticsPage analytics={analytics} darkMode={darkMode} />
          )}
          {activePage === 'products' && (
            <ProductAnalysisPage analytics={analytics} darkMode={darkMode} />
          )}
          {activePage === 'customers' && (
            <CustomerAnalysisPage analytics={analytics} darkMode={darkMode} />
          )}
          {activePage === 'regional' && (
            <RegionalAnalysisPage analytics={analytics} darkMode={darkMode} />
          )}
        </main>
      </div>
    </div>
  )
}
