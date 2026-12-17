/**
 * Client-side BI Aggregation Engine
 * Strictly matches SQLite analysis.sql rules:
 *  - Exclude 'Cancelled' and 'Returned' orders from Revenue, Profit, Valid Orders, AOV, and Active Customers.
 *  - Always use distinct Order IDs for order counts.
 *  - Also compute Cancellation & Return rates across all placed orders.
 */

const EXCLUDED_STATUSES = new Set(['Cancelled', 'Returned'])

export function isValidOrderStatus(status) {
  return !EXCLUDED_STATUSES.has(status)
}

export function filterTransactions(transactions, filters) {
  const {
    year = 'all',
    startDate = '',
    endDate = '',
    region = 'all',
    category = 'all',
    search = '',
  } = filters

  const query = search.trim().toLowerCase()

  return transactions.filter((row) => {
    if (year !== 'all' && !row.dt.startsWith(`${year}-`)) return false
    if (startDate && row.dt < startDate) return false
    if (endDate && row.dt > endDate) return false
    if (region !== 'all' && row.reg !== region) return false
    if (category !== 'all' && row.cat !== category) return false

    if (query) {
      const hay = `${row.oid} ${row.cid} ${row.p} ${row.cat} ${row.sub} ${row.ct} ${row.st} ${row.pm} ${row.stat}`.toLowerCase()
      if (!hay.includes(query)) return false
    }
    return true
  })
}

export function computeDashboardAnalytics(rows) {
  let totalRevenue = 0
  let totalProfit = 0
  let totalCost = 0
  let validUnits = 0

  const validOrderIds = new Set()
  const validCustomerIds = new Set()
  const allOrderStatusMap = new Map() // order_id -> { status, pm, reg }

  // Aggregation maps (valid orders only)
  const monthlyMap = new Map()
  const categoryMap = new Map()
  const subcategoryMap = new Map()
  const regionMap = new Map()
  const stateMap = new Map()
  const cityMap = new Map()
  const productMap = new Map()
  const paymentValidMap = new Map()
  const customerMap = new Map()
  const discountBandMap = new Map()
  const yearlyMap = new Map()

  for (const r of rows) {
    if (!allOrderStatusMap.has(r.oid)) {
      allOrderStatusMap.set(r.oid, {
        status: r.stat,
        pm: r.pm,
        reg: r.reg,
      })
    }

    if (!isValidOrderStatus(r.stat)) {
      continue
    }

    totalRevenue += r.rev
    totalProfit += r.prof
    totalCost += r.cost
    validUnits += r.q
    validOrderIds.add(r.oid)
    validCustomerIds.add(r.cid)

    const ym = r.dt.slice(0, 7)
    const yr = r.dt.slice(0, 4)

    // Yearly
    let yAcc = yearlyMap.get(yr)
    if (!yAcc) {
      yAcc = { year: yr, revenue: 0, profit: 0, orders: new Set(), customers: new Set() }
      yearlyMap.set(yr, yAcc)
    }
    yAcc.revenue += r.rev
    yAcc.profit += r.prof
    yAcc.orders.add(r.oid)
    yAcc.customers.add(r.cid)

    // Monthly
    let mAcc = monthlyMap.get(ym)
    if (!mAcc) {
      mAcc = {
        yearMonth: ym,
        year: Number(yr),
        month: Number(r.dt.slice(5, 7)),
        revenue: 0,
        profit: 0,
        cost: 0,
        units: 0,
        orders: new Set(),
        customers: new Set(),
      }
      monthlyMap.set(ym, mAcc)
    }
    mAcc.revenue += r.rev
    mAcc.profit += r.prof
    mAcc.cost += r.cost
    mAcc.units += r.q
    mAcc.orders.add(r.oid)
    mAcc.customers.add(r.cid)

    // Category
    let cAcc = categoryMap.get(r.cat)
    if (!cAcc) {
      cAcc = {
        category: r.cat,
        revenue: 0,
        cost: 0,
        profit: 0,
        units: 0,
        discountSum: 0,
        rowCount: 0,
        orders: new Set(),
      }
      categoryMap.set(r.cat, cAcc)
    }
    cAcc.revenue += r.rev
    cAcc.cost += r.cost
    cAcc.profit += r.prof
    cAcc.units += r.q
    cAcc.discountSum += r.d
    cAcc.rowCount += 1
    cAcc.orders.add(r.oid)

    // Subcategory
    const subKey = `${r.cat}::${r.sub}`
    let subAcc = subcategoryMap.get(subKey)
    if (!subAcc) {
      subAcc = {
        category: r.cat,
        subcategory: r.sub,
        revenue: 0,
        profit: 0,
        units: 0,
        orders: new Set(),
      }
      subcategoryMap.set(subKey, subAcc)
    }
    subAcc.revenue += r.rev
    subAcc.profit += r.prof
    subAcc.units += r.q
    subAcc.orders.add(r.oid)

    // Region
    let regAcc = regionMap.get(r.reg)
    if (!regAcc) {
      regAcc = {
        region: r.reg,
        revenue: 0,
        profit: 0,
        units: 0,
        orders: new Set(),
        customers: new Set(),
      }
      regionMap.set(r.reg, regAcc)
    }
    regAcc.revenue += r.rev
    regAcc.profit += r.prof
    regAcc.units += r.q
    regAcc.orders.add(r.oid)
    regAcc.customers.add(r.cid)

    // State
    let stAcc = stateMap.get(r.st)
    if (!stAcc) {
      stAcc = {
        state: r.st,
        region: r.reg,
        revenue: 0,
        profit: 0,
        units: 0,
        orders: new Set(),
      }
      stateMap.set(r.st, stAcc)
    }
    stAcc.revenue += r.rev
    stAcc.profit += r.prof
    stAcc.units += r.q
    stAcc.orders.add(r.oid)

    // City
    const cityKey = `${r.ct}::${r.st}`
    let ctAcc = cityMap.get(cityKey)
    if (!ctAcc) {
      ctAcc = {
        city: r.ct,
        state: r.st,
        region: r.reg,
        revenue: 0,
        profit: 0,
        units: 0,
        orders: new Set(),
      }
      cityMap.set(cityKey, ctAcc)
    }
    ctAcc.revenue += r.rev
    ctAcc.profit += r.prof
    ctAcc.units += r.q
    ctAcc.orders.add(r.oid)

    // Product
    let pAcc = productMap.get(r.p)
    if (!pAcc) {
      pAcc = {
        productName: r.p,
        category: r.cat,
        subcategory: r.sub,
        revenue: 0,
        profit: 0,
        cost: 0,
        units: 0,
        discountSum: 0,
        rowCount: 0,
        orders: new Set(),
      }
      productMap.set(r.p, pAcc)
    }
    pAcc.revenue += r.rev
    pAcc.profit += r.prof
    pAcc.cost += r.cost
    pAcc.units += r.q
    pAcc.discountSum += r.d
    pAcc.rowCount += 1
    pAcc.orders.add(r.oid)

    // Payment Method (Valid)
    let pmAcc = paymentValidMap.get(r.pm)
    if (!pmAcc) {
      pmAcc = {
        paymentMethod: r.pm,
        revenue: 0,
        profit: 0,
        orders: new Set(),
      }
      paymentValidMap.set(r.pm, pmAcc)
    }
    pmAcc.revenue += r.rev
    pmAcc.profit += r.prof
    pmAcc.orders.add(r.oid)

    // Customer
    let custAcc = customerMap.get(r.cid)
    if (!custAcc) {
      custAcc = {
        customerId: r.cid,
        region: r.reg,
        city: r.ct,
        state: r.st,
        revenue: 0,
        profit: 0,
        units: 0,
        orders: new Set(),
        firstOrderDate: r.dt,
        lastOrderDate: r.dt,
      }
      customerMap.set(r.cid, custAcc)
    }
    custAcc.revenue += r.rev
    custAcc.profit += r.prof
    custAcc.units += r.q
    custAcc.orders.add(r.oid)
    if (r.dt < custAcc.firstOrderDate) custAcc.firstOrderDate = r.dt
    if (r.dt > custAcc.lastOrderDate) custAcc.lastOrderDate = r.dt

    // Discount Bands
    const pct = Math.round(r.d * 100)
    const band = pct === 0 ? '0% (No Discount)' : `${pct}% Discount`
    let dAcc = discountBandMap.get(band)
    if (!dAcc) {
      dAcc = { band, pct, revenue: 0, profit: 0, units: 0, orders: new Set() }
      discountBandMap.set(band, dAcc)
    }
    dAcc.revenue += r.rev
    dAcc.profit += r.prof
    dAcc.units += r.q
    dAcc.orders.add(r.oid)
  }

  // Round totals cleanly
  totalRevenue = round2(totalRevenue)
  totalProfit = round2(totalProfit)
  totalCost = round2(totalCost)
  const validOrdersCount = validOrderIds.size
  const activeCustomersCount = validCustomerIds.size
  const aov = validOrdersCount > 0 ? round2(totalRevenue / validOrdersCount) : 0
  const profitMargin = totalRevenue > 0 ? round2((totalProfit / totalRevenue) * 100) : 0

  // Order Status Counts (across all placed orders)
  const statusCounts = {
    Delivered: 0,
    Shipped: 0,
    Processing: 0,
    Cancelled: 0,
    Returned: 0,
  }
  const paymentAllOrdersMap = new Map()
  for (const [, info] of allOrderStatusMap) {
    statusCounts[info.status] = (statusCounts[info.status] || 0) + 1
    let pmAll = paymentAllOrdersMap.get(info.pm)
    if (!pmAll) {
      pmAll = { paymentMethod: info.pm, totalOrders: 0, cancelled: 0, returned: 0 }
      paymentAllOrdersMap.set(info.pm, pmAll)
    }
    pmAll.totalOrders += 1
    if (info.status === 'Cancelled') pmAll.cancelled += 1
    if (info.status === 'Returned') pmAll.returned += 1
  }

  const totalPlacedOrders = allOrderStatusMap.size
  const cancellationRate =
    totalPlacedOrders > 0 ? round2((statusCounts.Cancelled / totalPlacedOrders) * 100) : 0
  const returnRate =
    totalPlacedOrders > 0 ? round2((statusCounts.Returned / totalPlacedOrders) * 100) : 0

  // Monthly Trend + MoM Growth
  const monthlyTrends = Array.from(monthlyMap.values())
    .sort((a, b) => a.yearMonth.localeCompare(b.yearMonth))
    .map((m, idx, arr) => {
      const rev = round2(m.revenue)
      const prof = round2(m.profit)
      const orders = m.orders.size
      const prevRev = idx > 0 ? round2(arr[idx - 1].revenue) : null
      const momGrowth =
        prevRev && prevRev > 0 ? round2(((rev - prevRev) / prevRev) * 100) : null
      return {
        yearMonth: m.yearMonth,
        year: m.year,
        month: m.month,
        revenue: rev,
        profit: prof,
        orders,
        customers: m.customers.size,
        units: m.units,
        aov: orders > 0 ? round2(rev / orders) : 0,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
        momGrowth,
      }
    })

  // Latest Monthly Growth KPI
  const latestMonth = monthlyTrends[monthlyTrends.length - 1] || null
  const prevMonth = monthlyTrends.length >= 2 ? monthlyTrends[monthlyTrends.length - 2] : null
  const monthlyGrowth = latestMonth && latestMonth.momGrowth !== null ? latestMonth.momGrowth : 0
  const monthlyGrowthLabel =
    latestMonth && prevMonth
      ? `${latestMonth.yearMonth} vs ${prevMonth.yearMonth}`
      : 'Single period'

  // Yearly summary + YoY Growth
  const yearlyComparison = Array.from(yearlyMap.values())
    .sort((a, b) => a.year.localeCompare(b.year))
    .map((y, idx, arr) => {
      const rev = round2(y.revenue)
      const prof = round2(y.profit)
      const prevRev = idx > 0 ? round2(arr[idx - 1].revenue) : null
      return {
        year: y.year,
        revenue: rev,
        profit: prof,
        orders: y.orders.size,
        customers: y.customers.size,
        aov: y.orders.size > 0 ? round2(rev / y.orders.size) : 0,
        yoyGrowth:
          prevRev && prevRev > 0 ? round2(((rev - prevRev) / prevRev) * 100) : null,
      }
    })

  const latestYoY =
    yearlyComparison.length >= 2
      ? yearlyComparison[yearlyComparison.length - 1].yoyGrowth
      : null

  // Monthly YoY Overlay (Jan - Dec: 2024 vs 2025)
  const monthOverlay = Array.from({ length: 12 }, (_, i) => ({
    month: i + 1,
    rev2024: 0,
    rev2025: 0,
    prof2024: 0,
    prof2025: 0,
  }))
  for (const m of monthlyTrends) {
    const slot = monthOverlay[m.month - 1]
    if (m.year === 2024) {
      slot.rev2024 = m.revenue
      slot.prof2024 = m.profit
    } else if (m.year === 2025) {
      slot.rev2025 = m.revenue
      slot.prof2025 = m.profit
    }
  }
  for (const slot of monthOverlay) {
    slot.yoyPct =
      slot.rev2024 > 0 ? round2(((slot.rev2025 - slot.rev2024) / slot.rev2024) * 100) : null
  }

  // Categories
  const categoryBreakdown = Array.from(categoryMap.values())
    .map((c) => {
      const rev = round2(c.revenue)
      const prof = round2(c.profit)
      return {
        category: c.category,
        revenue: rev,
        cost: round2(c.cost),
        profit: prof,
        orders: c.orders.size,
        units: c.units,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
        sharePct: totalRevenue > 0 ? round2((rev / totalRevenue) * 100) : 0,
        avgDiscountPct: c.rowCount > 0 ? round2((c.discountSum / c.rowCount) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // Subcategories
  const subcategoryBreakdown = Array.from(subcategoryMap.values())
    .map((s) => {
      const rev = round2(s.revenue)
      const prof = round2(s.profit)
      return {
        category: s.category,
        subcategory: s.subcategory,
        revenue: rev,
        profit: prof,
        orders: s.orders.size,
        units: s.units,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // Regions
  const regionalBreakdown = Array.from(regionMap.values())
    .map((r) => {
      const rev = round2(r.revenue)
      const prof = round2(r.profit)
      const orders = r.orders.size
      return {
        region: r.region,
        revenue: rev,
        profit: prof,
        orders,
        customers: r.customers.size,
        units: r.units,
        aov: orders > 0 ? round2(rev / orders) : 0,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
        sharePct: totalRevenue > 0 ? round2((rev / totalRevenue) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // States
  const stateBreakdown = Array.from(stateMap.values())
    .map((s) => {
      const rev = round2(s.revenue)
      const prof = round2(s.profit)
      const orders = s.orders.size
      return {
        state: s.state,
        region: s.region,
        revenue: rev,
        profit: prof,
        orders,
        units: s.units,
        aov: orders > 0 ? round2(rev / orders) : 0,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // Cities
  const cityBreakdown = Array.from(cityMap.values())
    .map((c) => {
      const rev = round2(c.revenue)
      const prof = round2(c.profit)
      const orders = c.orders.size
      return {
        city: c.city,
        state: c.state,
        region: c.region,
        revenue: rev,
        profit: prof,
        orders,
        units: c.units,
        aov: orders > 0 ? round2(rev / orders) : 0,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // Products
  const productBreakdown = Array.from(productMap.values())
    .map((p) => {
      const rev = round2(p.revenue)
      const prof = round2(p.profit)
      return {
        productName: p.productName,
        category: p.category,
        subcategory: p.subcategory,
        revenue: rev,
        profit: prof,
        cost: round2(p.cost),
        orders: p.orders.size,
        units: p.units,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
        avgDiscountPct: p.rowCount > 0 ? round2((p.discountSum / p.rowCount) * 100) : 0,
      }
    })
    .sort((a, b) => b.revenue - a.revenue)

  // Payment Methods
  const paymentBreakdown = Array.from(paymentValidMap.values())
    .map((pm) => {
      const rev = round2(pm.revenue)
      const orders = pm.orders.size
      const allInfo = paymentAllOrdersMap.get(pm.paymentMethod) || {
        totalOrders: orders,
        cancelled: 0,
        returned: 0,
      }
      return {
        paymentMethod: pm.paymentMethod,
        revenue: rev,
        profit: round2(pm.profit),
        orders,
        aov: orders > 0 ? round2(rev / orders) : 0,
        orderSharePct:
          validOrdersCount > 0 ? round2((orders / validOrdersCount) * 100) : 0,
        revenueSharePct: totalRevenue > 0 ? round2((rev / totalRevenue) * 100) : 0,
        cancellationRatePct:
          allInfo.totalOrders > 0
            ? round2((allInfo.cancelled / allInfo.totalOrders) * 100)
            : 0,
        returnRatePct:
          allInfo.totalOrders > 0
            ? round2((allInfo.returned / allInfo.totalOrders) * 100)
            : 0,
      }
    })
    .sort((a, b) => b.orders - a.orders)

  // Customer Segmentation & Leaderboard
  const segmentBuckets = new Map([
    ['1 Order (One-Time)', { segment: '1 Order (One-Time)', customers: 0, revenue: 0, profit: 0, orders: 0 }],
    ['2-3 Orders (Repeat)', { segment: '2-3 Orders (Repeat)', customers: 0, revenue: 0, profit: 0, orders: 0 }],
    ['4-6 Orders (Loyal)', { segment: '4-6 Orders (Loyal)', customers: 0, revenue: 0, profit: 0, orders: 0 }],
    ['7+ Orders (VIP)', { segment: '7+ Orders (VIP)', customers: 0, revenue: 0, profit: 0, orders: 0 }],
  ])

  const customerList = []
  let repeatCustomers = 0

  for (const c of customerMap.values()) {
    const oc = c.orders.size
    if (oc >= 2) repeatCustomers += 1
    const segName =
      oc === 1
        ? '1 Order (One-Time)'
        : oc <= 3
          ? '2-3 Orders (Repeat)'
          : oc <= 6
            ? '4-6 Orders (Loyal)'
            : '7+ Orders (VIP)'

    const bucket = segmentBuckets.get(segName)
    bucket.customers += 1
    bucket.revenue += c.revenue
    bucket.profit += c.profit
    bucket.orders += oc

    customerList.push({
      customerId: c.customerId,
      region: c.region,
      city: c.city,
      state: c.state,
      orders: oc,
      units: c.units,
      revenue: round2(c.revenue),
      profit: round2(c.profit),
      aov: oc > 0 ? round2(c.revenue / oc) : 0,
      segment: segName,
      firstOrderDate: c.firstOrderDate,
      lastOrderDate: c.lastOrderDate,
    })
  }

  customerList.sort((a, b) => b.revenue - a.revenue)

  const customerSegments = Array.from(segmentBuckets.values()).map((b) => ({
    segment: b.segment,
    customers: b.customers,
    customerSharePct:
      activeCustomersCount > 0 ? round2((b.customers / activeCustomersCount) * 100) : 0,
    revenue: round2(b.revenue),
    revenueSharePct: totalRevenue > 0 ? round2((b.revenue / totalRevenue) * 100) : 0,
    avgClv: b.customers > 0 ? round2(b.revenue / b.customers) : 0,
    avgOrders: b.customers > 0 ? round2(b.orders / b.customers) : 0,
  }))

  const repeatBuyerRate =
    activeCustomersCount > 0 ? round2((repeatCustomers / activeCustomersCount) * 100) : 0

  // Discount Band Analysis
  const discountBands = Array.from(discountBandMap.values())
    .sort((a, b) => a.pct - b.pct)
    .map((d) => {
      const rev = round2(d.revenue)
      const prof = round2(d.profit)
      return {
        band: d.band,
        pct: d.pct,
        revenue: rev,
        profit: prof,
        orders: d.orders.size,
        units: d.units,
        marginPct: rev > 0 ? round2((prof / rev) * 100) : 0,
      }
    })

  // Order Status Breakdown
  const orderStatusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
    status,
    orders: count,
    sharePct: totalPlacedOrders > 0 ? round2((count / totalPlacedOrders) * 100) : 0,
  }))

  return {
    kpis: {
      totalRevenue,
      totalProfit,
      totalCost,
      validOrders: validOrdersCount,
      totalPlacedOrders,
      activeCustomers: activeCustomersCount,
      aov,
      profitMargin,
      monthlyGrowth,
      monthlyGrowthLabel,
      latestYoY,
      cancellationRate,
      returnRate,
      validUnits,
      repeatBuyerRate,
      avgOrdersPerCustomer:
        activeCustomersCount > 0 ? round2(validOrdersCount / activeCustomersCount) : 0,
    },
    monthlyTrends,
    yearlyComparison,
    monthOverlay,
    categoryBreakdown,
    subcategoryBreakdown,
    regionalBreakdown,
    stateBreakdown,
    cityBreakdown,
    productBreakdown,
    paymentBreakdown,
    customerSegments,
    topCustomers: customerList.slice(0, 50),
    discountBands,
    orderStatusBreakdown,
  }
}

function round2(n) {
  return Math.round((n + Number.EPSILON) * 100) / 100
}
