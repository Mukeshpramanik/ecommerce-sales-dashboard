import React, { useState, useMemo } from 'react'
import { ArrowUpDown, ChevronLeft, ChevronRight, Download } from 'lucide-react'
import { formatINR, formatPercent } from '../utils/formatters'

const STATUS_STYLES = {
  Delivered:
    'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  Shipped:
    'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300',
  Processing:
    'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300',
  Cancelled:
    'bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-500/15 dark:text-rose-300',
  Returned:
    'bg-purple-50 text-purple-700 ring-purple-600/20 dark:bg-purple-500/15 dark:text-purple-300',
}

const COLUMNS = [
  { key: 'oid', label: 'Order ID' },
  { key: 'dt', label: 'Date' },
  { key: 'cid', label: 'Customer' },
  { key: 'p', label: 'Product' },
  { key: 'cat', label: 'Category' },
  { key: 'reg', label: 'Region' },
  { key: 'q', label: 'Qty', align: 'right' },
  { key: 'd', label: 'Disc.', align: 'right' },
  { key: 'rev', label: 'Revenue', align: 'right' },
  { key: 'prof', label: 'Profit', align: 'right' },
  { key: 'pm', label: 'Payment' },
  { key: 'stat', label: 'Status' },
]

export default function TransactionTable({ rows, onExportCSV }) {
  const [sortKey, setSortKey] = useState('dt')
  const [sortDir, setSortDir] = useState('desc')
  const [page, setPage] = useState(1)
  const [statusFilter, setStatusFilter] = useState('all')
  const pageSize = 12

  const statusFiltered = useMemo(() => {
    if (statusFilter === 'all') return rows
    return rows.filter((r) => r.stat === statusFilter)
  }, [rows, statusFilter])

  const sortedRows = useMemo(() => {
    const copy = [...statusFiltered]
    copy.sort((a, b) => {
      const av = a[sortKey]
      const bv = b[sortKey]
      if (typeof av === 'number' && typeof bv === 'number') {
        return sortDir === 'asc' ? av - bv : bv - av
      }
      return sortDir === 'asc'
        ? String(av).localeCompare(String(bv))
        : String(bv).localeCompare(String(av))
    })
    return copy
  }, [statusFiltered, sortKey, sortDir])

  const totalPages = Math.max(1, Math.ceil(sortedRows.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const pageRows = sortedRows.slice((safePage - 1) * pageSize, safePage * pageSize)

  const handleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(key)
      setSortDir('desc')
    }
    setPage(1)
  }

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 px-5 py-4 dark:border-slate-800">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Interactive Transaction Explorer
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Showing {sortedRows.length.toLocaleString('en-IN')} line items · Click any column header to sort
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value)
              setPage(1)
            }}
            aria-label="Filter table by order status"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 focus:border-teal-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Statuses</option>
            <option value="Delivered">Delivered</option>
            <option value="Shipped">Shipped</option>
            <option value="Processing">Processing</option>
            <option value="Cancelled">Cancelled</option>
            <option value="Returned">Returned</option>
          </select>

          <button
            type="button"
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Download className="h-3.5 w-3.5 text-teal-600 dark:text-teal-400" />
            <span>CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
              {COLUMNS.map((col) => (
                <th key={col.key} className="whitespace-nowrap px-4 py-3">
                  <button
                    type="button"
                    onClick={() => handleSort(col.key)}
                    className={`inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white ${
                      col.align === 'right' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <span>{col.label}</span>
                    <ArrowUpDown
                      className={`h-3 w-3 ${
                        sortKey === col.key ? 'text-teal-600 dark:text-teal-400' : 'opacity-40'
                      }`}
                    />
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {pageRows.length === 0 ? (
              <tr>
                <td
                  colSpan={COLUMNS.length}
                  className="px-4 py-10 text-center text-sm text-slate-500 dark:text-slate-400"
                >
                  No transactions match the current filters.
                </td>
              </tr>
            ) : (
              pageRows.map((row) => (
                <tr
                  key={row.id}
                  className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] font-semibold text-navy-900 dark:text-teal-300">
                    {row.oid}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-slate-600 dark:text-slate-300">
                    {row.dt}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {row.cid}
                  </td>
                  <td className="max-w-[210px] truncate px-4 py-2.5 font-medium text-slate-800 dark:text-slate-100" title={row.p}>
                    {row.p}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600 dark:text-slate-300">
                    {row.cat}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600 dark:text-slate-300">
                    {row.ct}, {row.reg}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-slate-700 dark:text-slate-200">
                    {row.q}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums text-slate-500 dark:text-slate-400">
                    {formatPercent(row.d * 100, 0)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-right tabular-nums font-semibold text-slate-900 dark:text-white">
                    {formatINR(row.rev, true)}
                  </td>
                  <td
                    className={`whitespace-nowrap px-4 py-2.5 text-right tabular-nums font-semibold ${
                      row.prof >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatINR(row.prof, true)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-slate-600 dark:text-slate-300">
                    {row.pm}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${
                        STATUS_STYLES[row.stat] || ''
                      }`}
                    >
                      {row.stat}
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/80 px-5 py-3 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
        <span>
          Page <strong className="text-slate-800 dark:text-slate-200">{safePage}</strong> of{' '}
          <strong className="text-slate-800 dark:text-slate-200">{totalPages}</strong>
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Prev
          </button>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Next
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
