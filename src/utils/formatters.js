/**
 * Formatting helpers for Indian Rupees (INR), Indian numbering system (Lakhs / Crores),
 * percentages, counts, and dates.
 */

const inrExactFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 2,
  minimumFractionDigits: 2,
})

const inrWholeFormatter = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

const numFormatter = new Intl.NumberFormat('en-IN')

export function formatINR(value, exact = false) {
  const num = Number(value) || 0
  return exact ? inrExactFormatter.format(num) : inrWholeFormatter.format(num)
}

export function formatINRCompact(value) {
  const num = Number(value) || 0
  const abs = Math.abs(num)
  const sign = num < 0 ? '-' : ''
  if (abs >= 1e7) {
    return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`
  }
  if (abs >= 1e5) {
    return `${sign}₹${(abs / 1e5).toFixed(2)} L`
  }
  if (abs >= 1e3) {
    return `${sign}₹${(abs / 1e3).toFixed(1)} K`
  }
  return `${sign}₹${abs.toFixed(0)}`
}

export function formatNumber(value) {
  return numFormatter.format(Math.round(Number(value) || 0))
}

export function formatPercent(value, decimals = 2) {
  const num = Number(value) || 0
  return `${num.toFixed(decimals)}%`
}

export function formatMonthLabel(ym) {
  if (!ym || !ym.includes('-')) return ym
  const [y, m] = ym.split('-')
  const date = new Date(Number(y), Number(m) - 1, 1)
  return date.toLocaleDateString('en-IN', { month: 'short', year: '2-digit' })
}

export function formatShortMonth(monthNum) {
  const date = new Date(2024, Number(monthNum) - 1, 1)
  return date.toLocaleDateString('en-IN', { month: 'short' })
}

export function exportTransactionsToCSV(rows, filename = 'ecommerce_sales_filtered.csv') {
  const headers = [
    'Order ID',
    'Order Date',
    'Customer ID',
    'Product Name',
    'Category',
    'Subcategory',
    'State',
    'City',
    'Region',
    'Quantity',
    'Unit Price',
    'Discount',
    'Revenue',
    'Cost',
    'Profit',
    'Payment Method',
    'Order Status',
  ]

  const escapeCsv = (val) => {
    const str = String(val ?? '')
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`
    }
    return str
  }

  const lines = [headers.join(',')]
  for (const r of rows) {
    lines.push(
      [
        r.oid,
        r.dt,
        r.cid,
        r.p,
        r.cat,
        r.sub,
        r.st,
        r.ct,
        r.reg,
        r.q,
        r.up,
        r.d,
        r.rev,
        r.cost,
        r.prof,
        r.pm,
        r.stat,
      ]
        .map(escapeCsv)
        .join(',')
    )
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute('download', filename)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
