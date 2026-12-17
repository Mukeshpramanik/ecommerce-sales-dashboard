import React from 'react'
import { Menu, Moon, Sun, Download } from 'lucide-react'

const PAGE_TITLES = {
  overview: {
    title: 'Executive Overview',
    subtitle: 'Real-time Indian e-commerce performance across 2024–2025',
  },
  sales: {
    title: 'Sales Analytics',
    subtitle: 'Monthly trends, MoM/YoY velocity, discount impact & order status',
  },
  products: {
    title: 'Product Analysis',
    subtitle: 'Category margins, top SKUs, and subcategory profitability',
  },
  customers: {
    title: 'Customer Analysis',
    subtitle: 'Repeat buyer cohorts, CLV segmentation & payment behavior',
  },
  regional: {
    title: 'Regional Analysis',
    subtitle: 'Pan-India zone, state, and metro/tier-2 city performance',
  },
}

export default function Header({
  activePage,
  darkMode,
  onToggleDarkMode,
  onOpenMobileMenu,
  onExportCSV,
  filteredCount,
}) {
  const meta = PAGE_TITLES[activePage] || PAGE_TITLES.overview

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white sm:text-xl">
              {meta.title}
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {meta.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
            <span className="hidden rounded bg-teal-700/80 px-1.5 py-0.5 text-[10px] sm:inline">
              {filteredCount.toLocaleString('en-IN')}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleDarkMode}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 shadow-sm transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
