import React from 'react'

export const CHART_PALETTE = [
  '#0D9488', // Teal 600
  '#2563EB', // Royal Blue 600 (high contrast in both Light & Dark modes)
  '#6366F1', // Indigo 500
  '#F59E0B', // Amber 500
  '#0EA5E9', // Sky 500
  '#EC4899', // Pink 500
]

export function ChartCard({ title, subtitle, action, children, className = '' }) {
  return (
    <div
      className={`flex min-w-0 flex-col rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-5 ${className}`}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">{title}</h3>
          {subtitle && (
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}

export function CustomINRTooltip({ active, payload, label, labelFormatter }) {
  if (!active || !payload || payload.length === 0) return null
  const displayLabel = labelFormatter ? labelFormatter(label) : label

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 px-3.5 py-2.5 text-xs shadow-lg backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/95">
      <div className="mb-1.5 font-semibold text-slate-900 dark:text-white">
        {displayLabel}
      </div>
      <div className="space-y-1">
        {payload.map((entry, idx) => (
          <div key={idx} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-slate-600 dark:text-slate-300">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: entry.color || entry.fill }}
              />
              {entry.name}
            </span>
            <span className="tabular-nums font-semibold text-slate-900 dark:text-white">
              {entry.unit === '%'
                ? `${Number(entry.value).toFixed(2)}%`
                : entry.unit === 'count'
                  ? Number(entry.value).toLocaleString('en-IN')
                  : new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                      maximumFractionDigits: 0,
                    }).format(entry.value)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
