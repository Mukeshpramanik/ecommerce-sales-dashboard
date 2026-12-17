import React, { useMemo } from 'react'
import {
  Sparkles,
  TrendingUp,
  ShieldAlert,
  Users,
  MapPin,
  Layers,
  ArrowRight,
} from 'lucide-react'
import {
  formatINR,
  formatINRCompact,
  formatMonthLabel,
  formatNumber,
  formatPercent,
} from '../utils/formatters'

function buildDynamicInsights(analytics) {
  const {
    kpis,
    categoryBreakdown,
    monthlyTrends,
    paymentBreakdown,
    customerSegments,
    regionalBreakdown,
    cityBreakdown,
  } = analytics

  if (!kpis || kpis.validOrders === 0) {
    return []
  }

  const insights = []

  // 1. Category Margin vs Volume Mix
  if (categoryBreakdown.length > 1) {
    const topRevCat = categoryBreakdown[0]
    const topMarginCat = [...categoryBreakdown].sort((a, b) => b.marginPct - a.marginPct)[0]
    const isSame = topRevCat.category === topMarginCat.category

    insights.push({
      id: 'category-mix',
      tag: 'Margin Mix',
      badge: `${formatPercent(topMarginCat.marginPct, 1)} Margin`,
      accent: 'teal',
      icon: Layers,
      title: isSame
        ? `${topRevCat.category} leads both revenue & margin`
        : `${topRevCat.category} drives volume; ${topMarginCat.category} drives margin`,
      finding: isSame
        ? `${topRevCat.category} contributes ${formatPercent(topRevCat.sharePct, 1)} of revenue (${formatINRCompact(topRevCat.revenue)}) at a ${formatPercent(topRevCat.marginPct, 2)} gross margin.`
        : `${topRevCat.category} accounts for ${formatPercent(topRevCat.sharePct, 1)} of revenue (${formatINRCompact(topRevCat.revenue)}) at a ${formatPercent(topRevCat.marginPct, 1)} margin, while ${topMarginCat.category} delivers a ${formatPercent(topMarginCat.marginPct, 1)} margin (${formatINRCompact(topMarginCat.profit)} profit).`,
      recommendation: `Bundle high-margin ${topMarginCat.category} add-ons on ${topRevCat.category} product pages to lift blended net margin above ${formatPercent(kpis.profitMargin + 1.5, 1)}.`,
    })
  } else if (categoryBreakdown.length === 1) {
    const cat = categoryBreakdown[0]
    insights.push({
      id: 'single-category',
      tag: 'Category Focus',
      badge: `${formatPercent(cat.marginPct, 1)} Margin`,
      accent: 'teal',
      icon: Layers,
      title: `${cat.category} unit economics snapshot`,
      finding: `Across ${formatNumber(cat.orders)} valid orders (${formatNumber(cat.units)} units), ${cat.category} generated ${formatINRCompact(cat.revenue)} revenue and ${formatINRCompact(cat.profit)} profit at an average discount of ${formatPercent(cat.avgDiscountPct, 1)}.`,
      recommendation: `Test tightening promotional discounts above 15% on top-selling ${cat.category} SKUs to protect net contribution margin.`,
    })
  }

  // 2. Seasonality & Peak Velocity
  if (monthlyTrends.length >= 2) {
    const peakMonth = [...monthlyTrends].sort((a, b) => b.revenue - a.revenue)[0]
    const avgMonthlyRev = kpis.totalRevenue / monthlyTrends.length
    const liftPct = avgMonthlyRev > 0 ? ((peakMonth.revenue - avgMonthlyRev) / avgMonthlyRev) * 100 : 0

    insights.push({
      id: 'seasonality',
      tag: 'Seasonality',
      badge: `+${formatPercent(liftPct, 0)} vs Avg`,
      accent: 'indigo',
      icon: TrendingUp,
      title: `Peak demand recorded in ${formatMonthLabel(peakMonth.yearMonth)}`,
      finding: `${formatMonthLabel(peakMonth.yearMonth)} reached ${formatINRCompact(peakMonth.revenue)} across ${formatNumber(peakMonth.orders)} orders (+${formatPercent(liftPct, 1)} above the ${formatINRCompact(avgMonthlyRev)} monthly average)${kpis.latestYoY !== null ? `, with ${kpis.latestYoY >= 0 ? '+' : ''}${formatPercent(kpis.latestYoY, 2)} YoY growth` : ''}.`,
      recommendation: `Pre-position fast-moving inventory 4–6 weeks ahead of Q4 festive sales and schedule high-margin cross-sells during peak traffic.`,
    })
  }

  // 3. Payment Rail & Cancellation Risk
  if (paymentBreakdown.length > 0) {
    const topPayment = paymentBreakdown[0]
    const cod = paymentBreakdown.find((p) => p.paymentMethod === 'Cash on Delivery')
    const upi = paymentBreakdown.find((p) => p.paymentMethod === 'UPI')

    if (cod && upi) {
      const codLeakage = cod.cancellationRatePct + cod.returnRatePct
      const upiLeakage = upi.cancellationRatePct + upi.returnRatePct
      insights.push({
        id: 'payment-risk',
        tag: 'Checkout Risk',
        badge: `${formatPercent(cod.cancellationRatePct, 1)} COD Cancel`,
        accent: 'amber',
        icon: ShieldAlert,
        title: `${topPayment.paymentMethod} leads checkout; COD carries higher return/cancel risk`,
        finding: `${topPayment.paymentMethod} handles ${formatPercent(topPayment.orderSharePct, 1)} of valid orders (${formatNumber(topPayment.orders)}), whereas Cash on Delivery shows a ${formatPercent(codLeakage, 1)} combined cancel/return rate vs ${formatPercent(upiLeakage, 1)} for UPI.`,
        recommendation: `Offer instant ₹50–₹100 prepaid/UPI checkout incentives and automated WhatsApp/OTP confirmation on COD orders above ₹2,500.`,
      })
    } else {
      insights.push({
        id: 'payment-share',
        tag: 'Payment Mix',
        badge: `${formatPercent(topPayment.orderSharePct, 1)} Share`,
        accent: 'amber',
        icon: ShieldAlert,
        title: `${topPayment.paymentMethod} is the dominant payment rail`,
        finding: `${topPayment.paymentMethod} accounts for ${formatPercent(topPayment.orderSharePct, 1)} of valid orders with an AOV of ${formatINR(topPayment.aov)} and a ${formatPercent(topPayment.cancellationRatePct, 1)} cancellation rate.`,
        recommendation: `Prioritize one-tap ${topPayment.paymentMethod} checkout flows and monitor return reasons in high-ticket categories.`,
      })
    }
  }

  // 4. Customer Retention & Pareto CLV
  if (customerSegments.length > 0) {
    const loyalAndVip = customerSegments.filter(
      (s) => s.segment.startsWith('4-6') || s.segment.startsWith('7+')
    )
    const loyalCustShare = loyalAndVip.reduce((acc, s) => acc + s.customerSharePct, 0)
    const loyalRevShare = loyalAndVip.reduce((acc, s) => acc + s.revenueSharePct, 0)
    const oneTime = customerSegments.find((s) => s.segment.startsWith('1 Order'))

    insights.push({
      id: 'customer-retention',
      tag: 'Retention',
      badge: `${formatPercent(kpis.repeatBuyerRate, 1)} Repeat`,
      accent: 'emerald',
      icon: Users,
      title: `Loyal & VIP cohorts generate outsized revenue share`,
      finding: `Repeat buyers represent ${formatPercent(kpis.repeatBuyerRate, 1)} of active customers, while 4+ order cohorts (${formatPercent(loyalCustShare, 1)} of buyers) contribute ${formatPercent(loyalRevShare, 1)} of total revenue${oneTime ? ` (vs ${formatPercent(oneTime.revenueSharePct, 1)} from 1-order shoppers)` : ''}.`,
      recommendation: `Launch a post-delivery 14-day win-back voucher targeting 1-time buyers to accelerate conversion into the 2–3 order repeat tier.`,
    })
  }

  // 5. Regional Concentration & City AOV Opportunity
  if (regionalBreakdown.length > 1 && cityBreakdown.length > 0) {
    const topReg = regionalBreakdown[0]
    const topCity = cityBreakdown[0]
    const highAovEmerging = [...regionalBreakdown]
      .filter((r) => r.region !== topReg.region)
      .sort((a, b) => b.aov - a.aov)[0]

    insights.push({
      id: 'regional-growth',
      tag: 'Geography',
      badge: `${formatPercent(topReg.sharePct, 1)} Top Zone`,
      accent: 'sky',
      icon: MapPin,
      title: `${topReg.region} India leads revenue; ${topCity.city} tops city volume`,
      finding: `${topReg.region} India contributes ${formatPercent(topReg.sharePct, 1)} of revenue (${formatINRCompact(topReg.revenue)}) led by ${topCity.city} (${formatINRCompact(topCity.revenue)}), while ${highAovEmerging ? `${highAovEmerging.region} India achieves a strong ${formatINR(highAovEmerging.aov)} AOV` : 'emerging hubs grow steadily'}.`,
      recommendation: `Expand regional fulfillment nodes near ${topCity.city} while running localized vernacular campaigns in high-AOV Tier-2 cities.`,
    })
  }

  return insights
}

const ACCENT_STYLES = {
  teal: {
    iconBg: 'bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400',
    badge: 'bg-teal-50 text-teal-700 ring-teal-600/20 dark:bg-teal-500/15 dark:text-teal-300',
  },
  indigo: {
    iconBg: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400',
    badge: 'bg-indigo-50 text-indigo-700 ring-indigo-600/20 dark:bg-indigo-500/15 dark:text-indigo-300',
  },
  amber: {
    iconBg: 'bg-amber-50 text-amber-600 dark:bg-amber-500/15 dark:text-amber-400',
    badge: 'bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-500/15 dark:text-amber-300',
  },
  emerald: {
    iconBg: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400',
    badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-500/15 dark:text-emerald-300',
  },
  sky: {
    iconBg: 'bg-sky-50 text-sky-600 dark:bg-sky-500/15 dark:text-sky-400',
    badge: 'bg-sky-50 text-sky-700 ring-sky-600/20 dark:bg-sky-500/15 dark:text-sky-300',
  },
}

export default function BusinessInsights({ analytics }) {
  const insights = useMemo(() => buildDynamicInsights(analytics), [analytics])

  if (insights.length === 0) {
    return null
  }

  return (
    <section
      aria-label="Dynamic business insights and recommendations"
      className="rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-teal-50 text-teal-600 dark:bg-teal-500/15 dark:text-teal-400">
            <Sparkles className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white">
              Automated Business Insights & Recommendations
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Dynamically calculated from the active filtered dataset ({formatNumber(analytics.kpis.validOrders)} valid orders)
            </p>
          </div>
        </div>
        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {insights.length} Live Signals
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {insights.map((item) => {
          const Icon = item.icon
          const style = ACCENT_STYLES[item.accent] || ACCENT_STYLES.teal
          return (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-slate-50/60 p-4 transition-colors hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className={`rounded-lg p-1.5 ${style.iconBg}`}>
                      <Icon className="h-3.5 w-3.5" />
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {item.tag}
                    </span>
                  </div>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ring-1 ring-inset ${style.badge}`}
                  >
                    {item.badge}
                  </span>
                </div>

                <h4 className="mt-3 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                  {item.title}
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                  {item.finding}
                </p>
              </div>

              <div className="mt-3 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/70">
                <p className="flex items-start gap-1.5 text-[11px] font-medium leading-relaxed text-teal-700 dark:text-teal-300">
                  <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  <span>{item.recommendation}</span>
                </p>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
