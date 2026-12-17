import React from 'react'
import {
  LayoutDashboard,
  TrendingUp,
  Package,
  Users,
  MapPin,
  Database,
  X,
  IndianRupee,
} from 'lucide-react'

const NAV_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard, badge: 'KPIs' },
  { id: 'sales', label: 'Sales Analytics', icon: TrendingUp },
  { id: 'products', label: 'Product Analysis', icon: Package },
  { id: 'customers', label: 'Customer Analysis', icon: Users },
  { id: 'regional', label: 'Regional Analysis', icon: MapPin },
]

export default function Sidebar({
  activePage,
  onSelectPage,
  mobileOpen,
  onCloseMobile,
  totalRows,
  validOrders,
}) {
  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 shrink-0 flex-col bg-navy-900 text-slate-100 shadow-xl transition-transform duration-200 ease-out lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 lg:overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800/80 px-5">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-500/15 text-teal-400 ring-1 ring-teal-400/30">
              <IndianRupee className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-bold tracking-tight text-white">
                BharatMart BI
              </div>
              <div className="text-[11px] font-medium text-teal-400">
                E-Commerce Analytics
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Dashboard pages">
          <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            Analytics Views
          </div>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            const isActive = activePage === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectPage(item.id)
                  onCloseMobile()
                }}
                className={`group flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-teal-500/15 text-teal-300 shadow-sm ring-1 ring-teal-500/30'
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon
                    className={`h-4 w-4 transition-colors ${
                      isActive ? 'text-teal-400' : 'text-slate-400 group-hover:text-teal-300'
                    }`}
                  />
                  <span>{item.label}</span>
                </span>
                {item.badge && (
                  <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-semibold text-teal-300">
                    {item.badge}
                  </span>
                )}
              </button>
            )
          })}
        </nav>

        {/* Dataset Status Card */}
        <div className="border-t border-slate-800/80 p-4">
          <div className="rounded-xl bg-slate-800/60 p-3.5 ring-1 ring-slate-700/60">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-300">
              <Database className="h-3.5 w-3.5" />
              <span>SQLite + Static JSON</span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-slate-400">
              {totalRows.toLocaleString('en-IN')} line items ·{' '}
              {validOrders.toLocaleString('en-IN')} valid orders
            </p>
            <p className="mt-1 text-[10px] text-slate-500">
              Cancelled & Returned excluded from revenue
            </p>
          </div>
        </div>
      </aside>
    </>
  )
}
