import React from 'react'
import { Search, RotateCcw, MapPin, Layers, Filter } from 'lucide-react'

export default function FilterBar({
  filters,
  onChange,
  onReset,
  regions,
  categories,
  minDate,
  maxDate,
  hasActiveFilters,
}) {
  return (
    <section
      aria-label="Dashboard filters"
      className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search */}
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) => onChange('search', e.target.value)}
            placeholder="Search order, SKU, city, customer..."
            aria-label="Search transactions"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-xs text-slate-800 placeholder-slate-400 transition-colors focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-500 dark:focus:bg-slate-800"
          />
        </div>

        {/* Year Filter */}
        <div className="relative w-full shrink-0 sm:w-44">
          <Filter className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={filters.year}
            onChange={(e) => onChange('year', e.target.value)}
            aria-label="Filter by year"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Years (2024–25)</option>
            <option value="2025">2025 Only</option>
            <option value="2024">2024 Only</option>
          </select>
        </div>

        {/* Region Filter */}
        <div className="relative w-full shrink-0 sm:w-36">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={filters.region}
            onChange={(e) => onChange('region', e.target.value)}
            aria-label="Filter by region"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Regions</option>
            {regions.map((r) => (
              <option key={r} value={r}>
                {r} India
              </option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div className="relative w-full shrink-0 sm:w-44">
          <Layers className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <select
            value={filters.category}
            onChange={(e) => onChange('category', e.target.value)}
            aria-label="Filter by category"
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pl-8 pr-3 text-xs font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>

        {/* Date Range */}
        <div className="flex w-full shrink-0 items-center gap-1.5 sm:w-auto">
          <input
            type="date"
            value={filters.startDate}
            min={minDate}
            max={filters.endDate || maxDate}
            onChange={(e) => onChange('startDate', e.target.value)}
            aria-label="Start date"
            className="w-full min-w-[128px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-[132px]"
          />
          <span className="shrink-0 text-xs text-slate-400">–</span>
          <input
            type="date"
            value={filters.endDate}
            min={filters.startDate || minDate}
            max={maxDate}
            onChange={(e) => onChange('endDate', e.target.value)}
            aria-label="End date"
            className="w-full min-w-[128px] rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-medium text-slate-700 focus:border-teal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 sm:w-[132px]"
          />
        </div>

        {/* Reset Filters */}
        <button
          type="button"
          onClick={onReset}
          disabled={!hasActiveFilters}
          className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors ${
            hasActiveFilters
              ? 'border-teal-200 bg-teal-50 text-teal-700 hover:bg-teal-100 dark:border-teal-800 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-900/50'
              : 'cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-600'
          }`}
          title="Reset all filters"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset</span>
        </button>
      </div>
    </section>
  )
}
