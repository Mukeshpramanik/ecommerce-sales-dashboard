# E-Commerce Sales Analysis Dashboard (Indian Retail BI)

A full-stack, portfolio-ready Business Intelligence solution analyzing **12,293 transaction line items across 9,300 Indian e-commerce orders (2024–2025)**. Built with **React.js, Vite, Tailwind CSS, Recharts, SQLite, Excel, and Power BI**, and engineered for zero-cost static deployment on **Vercel's Hobby plan** with 100% SQL-verified metrics.

---

## Table of Contents
1. [Business Problems Addressed](#business-problems-addressed)
2. [Tech Stack & Architecture](#tech-stack--architecture)
3. [Dataset & Business Rules](#dataset--business-rules)
4. [SQL Analysis & Verified Metrics](#sql-analysis--verified-metrics)
5. [Key Business Insights](#key-business-insights)
6. [Dashboard Features](#dashboard-features)
7. [Power BI Integration](#power-bi-integration)
8. [Local Setup & Verification](#local-setup--verification)
9. [Vercel Hobby Deployment](#vercel-hobby-deployment)
10. [Screenshots](#screenshots)

---

## Business Problems Addressed
Indian e-commerce operators face tight unit economics across high-ticket electronics, high-margin lifestyle categories, promotional festive spikes, and Cash-on-Delivery (COD) return/cancellation leakage. This project answers:
- **Revenue vs. Profitability**: Which categories drive top-line GMV versus net gross margin?
- **Seasonality & Growth Velocity**: How did 2025 perform YoY against 2024, and what is the October Diwali/festive surge impact?
- **Payment Rail Risk**: How does **UPI** adoption compare against **Cash on Delivery (COD)** cancellation and return rates?
- **Customer Retention & CLV**: What share of revenue comes from repeat, loyal, and VIP buyers versus one-time shoppers?
- **Regional Footprint**: How do North, West, South, East, and Central India compare across order volume, AOV, and profitability?

---

## Tech Stack & Architecture

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, Recharts, Lucide React |
| **Database & SQL** | SQLite 3 (`data/ecommerce_sales.db`), SQL (`sql/schema.sql`, `sql/analysis.sql`) |
| **Data Generation** | Python 3 + `openpyxl` (`scripts/generate_data.py`) |
| **BI & Spreadsheets** | Microsoft Power BI (`PowerBI/`), Excel `.xlsx` (`data/ecommerce_sales.xlsx`) |
| **Deployment** | Static SPA + SQL-derived JSON (`public/data/transactions.json`) for **Vercel Hobby** |

### Why Preprocessed Static JSON?
Instead of requiring a paid cloud database or serverless SQL runtime, `scripts/generate_data.py` populates SQLite and exports a compact SQL-backed JSON file (`public/data/transactions.json`). Client-side aggregations (`src/utils/analytics.js`) are verified against SQLite (`scripts/verify_parity.mjs`) to ensure **100% numeric parity** while enabling instant cross-filtering on Vercel's free Hobby tier.

---

## Dataset & Business Rules
- **Volume**: **12,293** line-item rows across **9,300** distinct orders (**2,846** active customers) from `2024-01-01` to `2025-12-31`.
- **Columns (17)**: `Order ID`, `Order Date`, `Customer ID`, `Product Name`, `Category`, `Subcategory`, `State`, `City`, `Region`, `Quantity`, `Unit Price`, `Discount`, `Revenue`, `Cost`, `Profit`, `Payment Method`, `Order Status`.
- **Core Business Rules**:
  1. **Cancelled and Returned orders are excluded** from Total Revenue, Total Profit, Valid Orders, AOV, and Active Customers.
  2. **Order counts always use `COUNT(DISTINCT order_id)`** (avoiding line-item double counting on multi-SKU baskets).
  3. **All currency is formatted in Indian Rupees (`₹`)** using the Indian numbering system (Lakhs / Crores).

---

## SQL Analysis & Verified Metrics
All queries live in [`sql/analysis.sql`](sql/analysis.sql) and run directly against [`data/ecommerce_sales.db`](data/ecommerce_sales.db):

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
5. Top 10 best-selling SKUs
6. Macro-region & state-level sales breakdown
7. Category-wise profitability & discount averages
8. Average Order Value by payment rail
9. Customer frequency segmentation (One-Time, Repeat, Loyal, VIP)
10. Overall & payment-method cancellation/return rates

---

## Key Business Insights
1. **Electronics Drives GMV; Fashion & Beauty Drive Margins**: Electronics generates **64.22%** of revenue (`₹3.43 Cr`) at an **11.82%** margin, whereas **Fashion** (**43.11%** margin) and **Beauty & Personal Care** (**45.57%** margin) punch far above their revenue weight in net profit contribution (`₹47.12 L` combined profit).
2. **Festive Q4 Surge**: October (Diwali/Festive peak) is the strongest month in both years—reaching `₹33.25 L` in Oct 2024 and surging **+39.3%** YoY to `₹46.32 L` in Oct 2025.
3. **UPI Leads Checkout; COD Drives Leakage**: **UPI** accounts for **45.58%** of valid orders (`3,751` orders) with a **6.72%** cancellation rate, whereas **Cash on Delivery (COD)** suffers a **9.80%** cancellation rate and **5.85%** return rate.
4. **Pareto Retention Effect**: Customers with 2+ orders (**66.97%** of active buyers) generate **88.28%** of total revenue; **VIP buyers (7+ orders, 7.66%)** alone contribute **27.09%** (`₹1.45 Cr`) of total revenue.
5. **Tri-Zone Dominance**: **North** (`29.57%`), **West** (`28.23%`), and **South** (`28.15%`) account for **85.95%** of revenue, led by Maharashtra (`₹1.05 Cr`), Karnataka (`₹60.28 L`), and Delhi (`₹45.54 L`).

---

## Dashboard Features
- **5 Analytical Pages**: Overview, Sales Analytics, Product Analysis, Customer Analysis, Regional Analysis
- **7 Dynamic KPI Cards**: Total Revenue, Total Profit, Total Orders, Average Order Value, Total Customers, Profit Margin, Monthly Growth
- **Interactive Visualizations**: Monthly Revenue & Profit Area Chart, Category Donut Chart, Regional Sales Bar Chart, Top 10 Products Bar Chart, Payment Distribution & Cancel Rate Combo Chart, Revenue vs Profit & Margin Chart, 2024 vs 2025 YoY Overlay, MoM Velocity Chart
- **Full Filtering & Export**: Year filter, Date Range picker, Region filter, Category filter, Instant Global Search, Reset Filters, Column-sortable Paginated Transaction Table, One-click CSV Export
- **UI/UX**: Navy sidebar, crisp white cards, teal accents, Light & Dark Mode toggle, responsive mobile navigation

---

## Power BI Integration
The [`PowerBI/`](PowerBI) directory contains everything needed to build the companion Power BI report:
- [`PowerBI/ecommerce_sales.xlsx`](PowerBI/ecommerce_sales.xlsx) — Formatted Excel workbook with `Transactions` and `Data_Dictionary` sheets
- [`PowerBI/DAX_Measures.txt`](PowerBI/DAX_Measures.txt) — Complete DAX measures for Revenue, Profit, AOV, MoM Growth, YoY Growth, Cancellation/Return rates, and CLV
- [`PowerBI/theme.json`](PowerBI/theme.json) — Navy & Teal Power BI JSON theme
- [`PowerBI/Data_Model.md`](PowerBI/Data_Model.md) — Star Schema & `DimDate` cardinality specification
- [`PowerBI/PowerBI_Setup.md`](PowerBI/PowerBI_Setup.md) — Step-by-step import & setup instructions
- [`PowerBI/Dashboard_Layout.md`](PowerBI/Dashboard_Layout.md) — Multi-page visual layout blueprint

---

## Local Setup & Verification

```bash
# 1. Install dependencies
npm install

# 2. (Optional) Regenerate synthetic dataset, SQLite DB, Excel, and JSON
python3 scripts/generate_data.py

# 3. Run SQLite analysis queries
sqlite3 -header -column data/ecommerce_sales.db < sql/analysis.sql

# 4. Verify 100% numeric parity between JS analytics engine and SQLite
npm run verify:sql

# 5. Start local development server
npm run dev

# 6. Build production bundle
npm run build
```

---

## Vercel Hobby Deployment
This project requires **zero backend servers or paid APIs**:
1. Push this repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com) (Hobby free plan).
3. Keep default Vite settings (`Build Command: npm run build`, `Output Directory: dist`).
4. [`vercel.json`](vercel.json) handles SPA routing and caching for `/data/transactions.json`.

---

## Screenshots
### Executive Overview (Light Mode)
![Executive Overview Dashboard](docs/screenshots/overview-light.png)
