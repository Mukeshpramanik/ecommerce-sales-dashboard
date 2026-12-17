# E-Commerce Sales Analysis Dashboard (Indian Retail BI)

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_Dashboard-0D9488?style=for-the-badge&logo=vercel&logoColor=white)](https://ecommerce-sales-dashboard-theta.vercel.app/)
[![React](https://img.shields.io/badge/React-18-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)](https://tailwindcss.com/)
[![SQLite](https://img.shields.io/badge/SQLite-3-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlite.org/)

> **Live Application:** [https://ecommerce-sales-dashboard-theta.vercel.app/](https://ecommerce-sales-dashboard-theta.vercel.app/)

---

## Project Overview
A full-stack, portfolio-ready **Historical Indian E-Commerce Sales Analysis Dashboard (2024–2025)** engineered to mirror enterprise Business Intelligence workflows. The platform analyzes **12,293 transaction line items across 9,300 distinct orders**, combining SQL-verified data modeling, interactive React + Recharts analytics, automated dynamic Business Insights, an Excel dataset, and companion Microsoft Power BI assets.

Designed specifically for **zero-cost static deployment on Vercel's Hobby plan** without paid backends or paid APIs, all dashboard KPIs, charts, insights, and transaction tables recalculate dynamically in the browser from SQL-derived JSON (`public/data/transactions.json`) with **100% numeric parity** against SQLite (`npm run verify:sql`).

---

## Dashboard Screenshots

### Executive Overview (Light Mode)
![Executive Overview Dashboard](docs/screenshots/overview-light.png)

> Interactive views include **Executive Overview**, **Sales Analytics**, **Product Analysis**, **Customer Analysis**, and **Regional Analysis**, all supporting Light/Dark mode, responsive mobile drawer navigation, global cross-filtering, and CSV export.

---

## Dataset Description (Synthetic Data)
This project uses a **100% synthetic Indian e-commerce dataset** generated deterministically via [`scripts/generate_data.py`](scripts/generate_data.py) (`SEED = 42`). It contains **no real customer PII, real payment data, or proprietary company records**.

- **Time Span**: `2024-01-01` to `2025-12-31` (24 full months with Indian festive Q4 seasonality)
- **Scale**: **12,293** line-item transactions across **9,300** distinct orders and **2,846** active buyers
- **Catalog & Geography**: **48** realistic SKUs across **6** categories (`Electronics`, `Fashion`, `Home & Kitchen`, `Beauty & Personal Care`, `Sports & Fitness`, `Books & Stationery`), spanning **17** Indian states/UTs and **31** metro & tier-2 cities across **5** macro-regions (`North`, `West`, `South`, `East`, `Central`)
- **Columns (17)**: `Order ID`, `Order Date`, `Customer ID`, `Product Name`, `Category`, `Subcategory`, `State`, `City`, `Region`, `Quantity`, `Unit Price`, `Discount`, `Revenue`, `Cost`, `Profit`, `Payment Method`, `Order Status`
- **Accounting & BI Rules**:
  1. **Cancelled (`7.09%`) and Returned (`4.43%`) orders are excluded** from Total Revenue, Total Profit, Valid Orders, AOV, and Active Customers.
  2. **Order counts always use `COUNT(DISTINCT order_id)`** to avoid line-item double counting on multi-SKU baskets.
  3. **All monetary values are formatted in Indian Rupees (`₹`)** using Indian Lakhs/Crores notation.

---

## SQL Analysis
All analytical queries live in [`sql/analysis.sql`](sql/analysis.sql) and run directly against [`data/ecommerce_sales.db`](data/ecommerce_sales.db) (schema in [`sql/schema.sql`](sql/schema.sql)):

| Metric | SQLite Verified Value |
| :--- | :--- |
| **Total Revenue (Net)** | `₹5,33,54,232.30` (`₹5.34 Cr`) |
| **Total Profit** | `₹1,18,61,251.72` (`₹1.19 Cr`) |
| **Profit Margin** | `22.23%` |
| **Valid Orders (Distinct)** | `8,229` (out of `9,300` placed) |
| **Average Order Value (AOV)** | `₹6,483.68` |
| **Active Customers** | `2,846` |
| **YoY Revenue Growth (2025 vs 2024)** | `+20.09%` (`₹2.91 Cr` vs `₹2.42 Cr`) |
| **Cancellation Rate / Return Rate** | `7.09%` / `4.43%` |

Queries included in `sql/analysis.sql`:
1. Executive KPI summary
2. Monthly revenue trends & AOV
3. Month-over-Month (MoM) growth using `LAG()` window functions
4. Year-over-Year (YoY) annual and same-month comparison (`2024` vs `2025`)
5. Top 10 best-selling products
6. Macro-region & state-level sales breakdown
7. Category-wise profitability & average discount rates
8. Average Order Value across payment methods
9. Customer purchase frequency segmentation (`One-Time`, `Repeat`, `Loyal`, `VIP`)
10. Overall & payment-method cancellation/return rates

---

## Business Insights
The dashboard features a **dynamic Business Insights & Recommendations engine** (`src/components/BusinessInsights.jsx`) that automatically recalculates insights for any active filter combination. Across the full 2024–2025 dataset:

1. **Margin vs. Volume Mix**: **Electronics** generates **64.22%** of revenue (`₹3.43 Cr`) at an **11.82%** gross margin, whereas **Beauty & Personal Care** (**45.57%** margin) and **Fashion** (**43.11%** margin) deliver outsized profitability. *Recommendation*: Bundle high-margin lifestyle add-ons with Electronics checkouts to lift blended net margin.
2. **Festive Q4 Seasonality**: October (Diwali/Festive sale peak) is the highest-revenue month in both years—reaching `₹33.25 L` in Oct 2024 and surging to `₹46.32 L` in Oct 2025 (+84% above monthly average). *Recommendation*: Pre-position fast-moving inventory 4–6 weeks ahead of Q4.
3. **UPI Dominance vs. COD Leakage**: **UPI** handles **45.58%** of valid orders (`3,751` orders) with a **6.72%** cancellation rate, while **Cash on Delivery (COD)** suffers a **9.80%** cancellation rate and **5.85%** return rate. *Recommendation*: Incentivize prepaid/UPI checkout and enforce OTP confirmation for high-value COD orders.
4. **Pareto Retention Effect**: Repeat buyers (**66.97%** of active customers) drive **88.28%** of revenue, and **4+ order Loyal/VIP cohorts** (**24.84%** of buyers) generate **55.80%** (`₹2.98 Cr`) of total revenue. *Recommendation*: Trigger 14-day post-delivery win-back offers for 1-time buyers.
5. **Regional Concentration**: **North** (`29.57%`), **West** (`28.23%`), and **South** (`28.15%`) contribute **85.95%** of revenue, led by Maharashtra (`₹1.05 Cr`), Karnataka (`₹60.28 L`), and Delhi (`₹45.54 L`).

---

## Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Recharts, Lucide React |
| **Database & SQL** | SQLite 3, SQL (`sql/schema.sql`, `sql/analysis.sql`) |
| **Data & Spreadsheets** | Python 3, `openpyxl`, Excel `.xlsx`, CSV, Static JSON |
| **BI Reporting** | Microsoft Power BI (`PowerBI/DAX_Measures.txt`, `theme.json`, `Data_Model.md`) |
| **Hosting** | Vercel Hobby (static SPA + [`vercel.json`](vercel.json)) |

---

## Installation Instructions

### Prerequisites
- Node.js `>= 18` and npm
- Python 3 + `sqlite3` (only needed if regenerating data or re-running SQL checks)

### Local Setup
```bash
# 1. Clone the repository
git clone https://github.com/Mukeshpramanik/ecommerce-sales-dashboard.git
cd ecommerce-sales-dashboard

# 2. Install frontend dependencies
npm install

# 3. Run the development server
npm run dev
```

### Verification & Optional Data Pipeline Commands
```bash
# Build production bundle
npm run build

# Verify 100% numeric parity between JS analytics engine and SQLite
npm run verify:sql

# Run SQLite analysis queries directly
sqlite3 -header -column data/ecommerce_sales.db < sql/analysis.sql

# (Optional) Regenerate synthetic dataset, SQLite DB, Excel, and JSON
python3 scripts/generate_data.py
```

---

## Power BI Integration
Ready-to-use Power BI files are stored in [`PowerBI/`](PowerBI):
- [`PowerBI/ecommerce_sales.xlsx`](PowerBI/ecommerce_sales.xlsx) — Excel dataset (`Transactions` + `Data_Dictionary`)
- [`PowerBI/DAX_Measures.txt`](PowerBI/DAX_Measures.txt) — DAX measures for Revenue, Profit, AOV, MoM Growth, YoY Growth, Cancel/Return Rates, and CLV
- [`PowerBI/theme.json`](PowerBI/theme.json) — Navy & Teal Power BI JSON theme
- [`PowerBI/Data_Model.md`](PowerBI/Data_Model.md), [`PowerBI/PowerBI_Setup.md`](PowerBI/PowerBI_Setup.md), and [`PowerBI/Dashboard_Layout.md`](PowerBI/Dashboard_Layout.md)
