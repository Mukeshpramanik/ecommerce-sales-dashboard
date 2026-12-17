import React from 'react'
import { ArrowUpRight, ArrowDownRight } from 'lucide-react'

export default function KPICard({
  title,
  value,
  subtitle,
  icon: Icon,
  trendValue,
  trendLabel,
  accentColor = 'teal',
  titleTooltip,
}) {
  const isPositive = typeof trendValue === 'number' ? trendValue >= 0 : null

  const accentMap = {
    teal: 'bg-teal-50 text-teal-600 dark:bg-teal-500/10 dark:text-teal-400',
    navy: 'bg-slate-100 text-navy-900 dark:bg-slate-800 dark:text-slate-200',
    indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/10 dark:text-indigo-400',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400',
    emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
    rose: 'bg-rose-50 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400',
  }

  return (
    <div
      title={titleTooltip || ''}
      className="flex min-w-0 flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-shadow hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex min-h-[2.25rem] items-start justify-between gap-2">
        <span className="text-[11px] font-semibold uppercase leading-snug tracking-wide text-slate-500 dark:text-slate-400">
          {title}
        </span>
        {Icon && (
          <div className={`shrink-0 rounded-lg p-1.5 ${accentMap[accentColor] || accentMap.teal}`}>
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="whitespace-nowrap tabular-nums text-xl font-bold tracking-tight text-slate-900 dark:text-white xl:text-[19px] 2xl:text-[22px]">
          {value}
        </div>
        <div className="mt-2 flex min-h-[1.5rem] flex-wrap items-center gap-1.5 text-[11px] leading-tight">
          {isPositive !== null && (
            <span
              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 font-semibold ${
                isPositive
                  ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400'
                  : 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400'
              }`}
            >
              {isPositive ? (
                <ArrowUpRight className="h-3 w-3" />
              ) : (
                <ArrowDownRight className="h-3 w-3" />
              )}
              {Math.abs(trendValue).toFixed(2)}%
            </span>
          )}
          <span className="text-slate-500 dark:text-slate-400">
            {trendLabel || subtitle}
          </span>
        </div>
      </div>
    </div>
  )
}
